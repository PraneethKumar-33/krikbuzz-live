import { createApp } from "./app.js";
import { config } from "./config.js";

async function main() {
  const instance = await createApp();

  instance.server.listen(config.port, "0.0.0.0", () => {
    console.log(
      `[krikbuzz-live] Listening on http://0.0.0.0:${config.port} (db=${instance.repo.driver}, broker=${instance.broker.mode}, instance=${config.instanceId})`
    );
    instance.simulator.startDemoLoop();
  });

  const shutdown = async (signal: string) => {
    console.log(`[krikbuzz-live] Received ${signal}, shutting down gracefully...`);
    await instance.close();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("[krikbuzz-live] fatal startup error:", err);
  process.exit(1);
});
