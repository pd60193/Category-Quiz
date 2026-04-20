import express from "express";
import cors from "cors";
import { existsSync } from "node:fs";
import path from "node:path";
import { loadConfig } from "./config.js";
import { loadSession } from "./session.js";
import { configRouter } from "./routes/config.js";
import { stateRouter } from "./routes/state.js";
import { CLIENT_DIST_DIR, MEDIA_DIR } from "./paths.js";

const PORT = Number(process.env.PORT ?? 3001);
const SERVE_CLIENT = process.env.SERVE_CLIENT === "1" || process.env.NODE_ENV === "production";

async function main() {
  const config = await loadConfig();
  await loadSession(config.teams);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      service: "category-quiz",
      time: Date.now(),
      categories: config.quiz.categories.length,
      teams: config.teams.length,
    });
  });

  app.use("/api/config", configRouter(config));
  app.use("/api/state", stateRouter(config));

  // Serve /media so production-mode server can deliver bundled assets.
  // In dev, Vite proxies /media here too, so local media files resolve uniformly.
  app.use("/media", express.static(MEDIA_DIR));

  if (SERVE_CLIENT) {
    if (!existsSync(CLIENT_DIST_DIR)) {
      console.warn(
        `[server] SERVE_CLIENT set but ${CLIENT_DIST_DIR} is missing — run 'npm run build' first.`,
      );
    } else {
      app.use(express.static(CLIENT_DIST_DIR));
      // SPA fallback: any non-API route serves index.html.
      app.get(/^(?!\/api\/|\/media\/).*/, (_req, res) => {
        res.sendFile(path.join(CLIENT_DIST_DIR, "index.html"));
      });
    }
  }

  app.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
    console.log(`[server]   quiz: ${config.quiz.title}`);
    console.log(`[server]   ${config.quiz.categories.length} categories, ${config.teams.length} teams`);
    if (SERVE_CLIENT) console.log(`[server]   serving client from ${CLIENT_DIST_DIR}`);
  });
}

main().catch((err) => {
  console.error("[server] failed to start:", err);
  process.exit(1);
});
