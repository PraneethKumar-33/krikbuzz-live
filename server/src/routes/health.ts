import { Router } from "express";
import { getActiveLlmInfo } from "../ai/llmClient.js";
import type { MatchRepository } from "../db/types.js";
import type { PubSubBroker } from "../realtime/broker.js";
import type { WsHub } from "../realtime/wsHub.js";

export function createHealthRouter(
  repo: MatchRepository,
  wsHub: WsHub,
  broker: PubSubBroker
): Router {
  const router = Router();

  router.get("/", async (_req, res) => {
    const dbOk = await repo.ping();
    res.status(dbOk ? 200 : 503).json({
      status: dbOk ? "ok" : "degraded",
      db: repo.driver,
      broker: broker.mode,
      wsClients: wsHub.getClientCount(),
      llm: getActiveLlmInfo(),
      uptimeSeconds: Math.floor(process.uptime())
    });
  });

  return router;
}
