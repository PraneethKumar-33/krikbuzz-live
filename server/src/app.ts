import cors from "cors";
import express from "express";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { config } from "./config.js";
import { createRepository, type MatchRepository } from "./db/index.js";
import { BallSimulator } from "./engine/simulator.js";
import { createBroker, type PubSubBroker } from "./realtime/broker.js";
import { WsHub } from "./realtime/wsHub.js";
import { createAuthRouter } from "./routes/auth.js";
import { createHealthRouter } from "./routes/health.js";
import { createMatchesRouter } from "./routes/matches.js";

export interface AppInstance {
  app: express.Express;
  server: http.Server;
  repo: MatchRepository;
  broker: PubSubBroker;
  wsHub: WsHub;
  simulator: BallSimulator;
  close(): Promise<void>;
}

export async function createApp(): Promise<AppInstance> {
  const repo = await createRepository();
  const broker = await createBroker();

  const app = express();
  app.set("trust proxy", 1);
  app.use(
    cors({
      origin: config.corsOrigin === "*" ? true : config.corsOrigin.split(",").map((s) => s.trim()),
      credentials: true
    })
  );
  app.use(express.json({ limit: "64kb" }));

  const server = http.createServer(app);
  const wsHub = new WsHub(server, repo, broker);
  const simulator = new BallSimulator(repo, wsHub);

  // API contract routes
  app.use("/api/health", createHealthRouter(repo, wsHub, broker));
  app.use("/api/auth", createAuthRouter(repo));
  app.use("/api/matches", createMatchesRouter(repo, wsHub, simulator));

  // Unknown API route -> JSON 404
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  // Serve built React SPA on the same origin (for single-URL cloud deployment)
  const clientDistDir = path.resolve(process.cwd(), "dist/client");
  if (fs.existsSync(clientDistDir)) {
    app.use(
      express.static(clientDistDir, {
        index: false,
        setHeaders(res, filePath) {
          if (filePath.endsWith("sw.js") || filePath.endsWith("manifest.webmanifest")) {
            res.setHeader("Cache-Control", "no-cache");
          }
        }
      })
    );
    app.get(/^(?!\/api|\/ws).*/, (_req, res) => {
      res.sendFile(path.join(clientDistDir, "index.html"));
    });
  } else {
    app.get("/", (_req, res) => {
      res.json({
        name: "Krikbuzz Live API",
        status: "ok",
        hint: "Run `npm run build:client` to serve the web client from this origin."
      });
    });
  }

  // Error handler
  app.use(
    (
      err: Error & { status?: number },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error("[http] unhandled error:", err.message);
      res.status(err.status || 500).json({ error: err.message || "Internal server error." });
    }
  );

  const close = async () => {
    simulator.stop();
    await wsHub.close();
    await broker.close();
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await repo.close();
  };

  return { app, server, repo, broker, wsHub, simulator, close };
}
