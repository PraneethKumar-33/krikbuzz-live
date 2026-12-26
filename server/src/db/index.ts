import crypto from "node:crypto";
import { config } from "../config.js";
import { HISTORICAL_MATCH_ARCHIVE } from "../engine/matchArchive.js";
import {
  ALL_TEAMS,
  INTERNATIONAL_FIXTURES,
  VENUES,
  generateMatchContext
} from "../engine/teams.js";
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
  // Seed all real international Men's & Women's fixtures (including always-live `demo`)
  for (const fixture of INTERNATIONAL_FIXTURES) {
    const teamA = ALL_TEAMS[fixture.teamACode];
    const teamB = ALL_TEAMS[fixture.teamBCode];
    const venue = VENUES[fixture.venueKey];
    const existing = await repo.getMatch(fixture.id);
    const context = existing?.context ?? generateMatchContext(fixture);

    await repo.upsertMatch({
      id: fixture.id,
      title: fixture.title,
      shortTitle: fixture.shortTitle,
      venue: `${venue.name}, ${venue.city}`,
      teamA: teamA.name,
      teamAShort: teamA.shortName,
      teamB: teamB.name,
      teamBShort: teamB.shortName,
      category: fixture.category,
      format: fixture.format,
      oversPerInnings: fixture.oversOverride ?? config.oversPerInnings,
      status: existing?.status ?? "live",
      loopNumber: existing?.loopNumber ?? 1,
      currentInnings: existing?.currentInnings ?? 1,
      lastSeq: existing?.lastSeq ?? 0,
      inningsSummaries: existing?.inningsSummaries ?? [],
      context,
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

  // Seed historical international & league match archive idempotently
  for (const archived of HISTORICAL_MATCH_ARCHIVE) {
    await repo.insertMatchHistory(archived);
  }
}
