import dotenv from "dotenv";
import crypto from "node:crypto";

dotenv.config();

const isProd = process.env.NODE_ENV === "production";

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  isProd,
  jwtSecret:
    process.env.JWT_SECRET ||
    (isProd
      ? crypto.randomBytes(32).toString("hex")
      : "dev-krikbuzz-live-jwt-secret-change-in-prod"),
  corsOrigin: process.env.CORS_ORIGIN || "*",
  databaseUrl: (process.env.DATABASE_URL || "").trim(),
  sqlitePath: process.env.SQLITE_PATH || "./data/krikbuzz.db",
  redisUrl: (process.env.REDIS_URL || "").trim(),
  enableSimulator: (process.env.ENABLE_SIMULATOR || "true").toLowerCase() !== "false",
  ballIntervalMs: Math.max(500, Number(process.env.BALL_INTERVAL_MS || 2500)),
  oversPerInnings: Math.max(2, Math.min(20, Number(process.env.OVERS_PER_INNINGS || 6))),
  inningsBreakMs: Math.max(1000, Number(process.env.INNINGS_BREAK_MS || 8000)),
  matchResetMs: Math.max(1000, Number(process.env.MATCH_RESET_MS || 10000)),
  adminEmail: (process.env.ADMIN_EMAIL || "admin@krikbuzz.live").toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || "Admin@Krikbuzz2026",
  adminName: process.env.ADMIN_NAME || "Match Admin",
  demoFanEmail: (process.env.DEMO_FAN_EMAIL || "fan@krikbuzz.live").toLowerCase(),
  demoFanPassword: process.env.DEMO_FAN_PASSWORD || "Fan@Krikbuzz2026",
  demoFanName: process.env.DEMO_FAN_NAME || "Rohit Fan",
  geminiApiKey: (process.env.GEMINI_API_KEY || "").trim(),
  geminiModel: (process.env.GEMINI_MODEL || "gemini-3.5-flash-lite").trim(),
  openaiCompatApiKey: (process.env.OPENAI_COMPAT_API_KEY || "").trim(),
  openaiCompatBaseUrl: (process.env.OPENAI_COMPAT_BASE_URL || "https://api.groq.com/openai/v1").trim(),
  openaiCompatModel: (process.env.OPENAI_COMPAT_MODEL || "llama-3.1-8b-instant").trim(),
  googleClientId: (process.env.GOOGLE_CLIENT_ID || "").trim(),
  instanceId: process.env.INSTANCE_ID || `inst-${crypto.randomBytes(4).toString("hex")}`
};
