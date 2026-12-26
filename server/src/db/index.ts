import crypto from "node:crypto";
import { config } from "../config.js";
import { DEMO_MATCH_META } from "../engine/teams.js";
import { hashPassword } from "../utils/auth.js";
import { PostgresRepository } from "./postgres.js";
import { SqliteRepository } from "./sqlite.js";
import type { MatchRepository } from "./types.js";

export * from "./types.js";

export async function createRepository(): Promise<MatchRepository> {
  const repo: MatchRepository = config.databaseUrl
    ? new PostgresRepository(config.databaseUrl)
    : new SqliteRepository(config.sqlitePath);

  await repo.init();
  await seedDefaults(repo);
  return repo;
}

async function seedDefaults(repo: MatchRepository): Promise<void> {
  // Always ensure demo match exists
  const existingDemo = await repo.getMatch(DEMO_MATCH_META.id);
  if (!existingDemo) {
    await repo.upsertMatch({
      ...DEMO_MATCH_META,
      oversPerInnings: config.oversPerInnings,
      status: "live",
      loopNumber: 1,
      currentInnings: 1,
      lastSeq: 0,
      inningsSummaries: [],
      updatedAt: new Date().toISOString()
    });
  } else if (existingDemo.oversPerInnings !== config.oversPerInnings) {
    await repo.upsertMatch({
      ...existingDemo,
      oversPerInnings: config.oversPerInnings,
      updatedAt: new Date().toISOString()
    });
  }

  // Seed admin account
  const existingAdmin = await repo.findUserByEmail(config.adminEmail);
  if (!existingAdmin) {
    await repo.createUser({
      id: `usr-admin-${crypto.randomBytes(4).toString("hex")}`,
      email: config.adminEmail,
      passwordHash: hashPassword(config.adminPassword),
      name: config.adminName,
      role: "admin"
    });
  }

  // Seed demo fan account (documented in README for quick reviewer testing)
  const existingFan = await repo.findUserByEmail(config.demoFanEmail);
  if (!existingFan) {
    await repo.createUser({
      id: `usr-fan-${crypto.randomBytes(4).toString("hex")}`,
      email: config.demoFanEmail,
      passwordHash: hashPassword(config.demoFanPassword),
      name: config.demoFanName,
      role: "fan"
    });
  }
}
