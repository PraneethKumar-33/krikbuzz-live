import { Redis } from "ioredis";
import { config } from "../config.js";

export interface BrokerEnvelope {
  channel: string;
  matchId: string;
  origin: string;
  payload: Record<string, unknown>;
}

export type BrokerHandler = (envelope: BrokerEnvelope) => void;

export interface PubSubBroker {
  readonly mode: "memory" | "redis";
  publish(matchId: string, payload: Record<string, unknown>): Promise<void>;
  subscribe(handler: BrokerHandler): void;
  close(): Promise<void>;
}

export class InMemoryBroker implements PubSubBroker {
  readonly mode = "memory" as const;
  private handlers = new Set<BrokerHandler>();

  async publish(matchId: string, payload: Record<string, unknown>): Promise<void> {
    const envelope: BrokerEnvelope = {
      channel: `match:${matchId}`,
      matchId,
      origin: config.instanceId,
      payload
    };
    for (const handler of this.handlers) {
      handler(envelope);
    }
  }

  subscribe(handler: BrokerHandler): void {
    this.handlers.add(handler);
  }

  async close(): Promise<void> {
    this.handlers.clear();
  }
}

const REDIS_CHANNEL = "krikbuzz:events";

/**
 * Redis Pub/Sub broker enabling horizontal WebSocket fan-out across 2+ API instances (G1).
 */
export class RedisBroker implements PubSubBroker {
  readonly mode = "redis" as const;
  private pub: Redis;
  private sub: Redis;
  private handlers = new Set<BrokerHandler>();

  constructor(redisUrl: string) {
    this.pub = new Redis(redisUrl, { maxRetriesPerRequest: 3, lazyConnect: true });
    this.sub = new Redis(redisUrl, { maxRetriesPerRequest: 3, lazyConnect: true });
  }

  async connect(): Promise<void> {
    await Promise.all([this.pub.connect(), this.sub.connect()]);
    await this.sub.subscribe(REDIS_CHANNEL);
    this.sub.on("message", (_channel: string, raw: string) => {
      try {
        const envelope = JSON.parse(raw) as BrokerEnvelope;
        // Skip messages that originated locally — local broadcast already delivered them with 0 extra hop.
        if (envelope.origin === config.instanceId) return;
        for (const handler of this.handlers) {
          handler(envelope);
        }
      } catch {
        // Ignore malformed messages on channel
      }
    });
  }

  async publish(matchId: string, payload: Record<string, unknown>): Promise<void> {
    const envelope: BrokerEnvelope = {
      channel: `match:${matchId}`,
      matchId,
      origin: config.instanceId,
      payload
    };
    // Deliver locally first for sub-millisecond same-instance fan-out
    for (const handler of this.handlers) {
      handler(envelope);
    }
    try {
      await this.pub.publish(REDIS_CHANNEL, JSON.stringify(envelope));
    } catch (err) {
      console.error("[redis] publish error:", (err as Error).message);
    }
  }

  subscribe(handler: BrokerHandler): void {
    this.handlers.add(handler);
  }

  async close(): Promise<void> {
    this.handlers.clear();
    await Promise.allSettled([this.sub.quit(), this.pub.quit()]);
  }
}

export async function createBroker(): Promise<PubSubBroker> {
  if (!config.redisUrl) {
    return new InMemoryBroker();
  }
  try {
    const broker = new RedisBroker(config.redisUrl);
    await broker.connect();
    console.log(`[broker] Connected to Redis pub/sub (${config.redisUrl.replace(/:[^:@]+@/, ":***@")})`);
    return broker;
  } catch (err) {
    console.warn(`[broker] Redis unavailable (${(err as Error).message}); falling back to in-memory broker.`);
    return new InMemoryBroker();
  }
}
