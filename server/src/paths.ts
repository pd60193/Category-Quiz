import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Walk upward from this file until we find a directory that contains
// config/quiz.json. Works in dev (server/src/) and when compiled under
// server/dist/server/src/. Falls back to cwd if the marker is missing.
function findRepoRoot(start: string): string {
  let cur = start;
  while (cur !== path.dirname(cur)) {
    if (existsSync(path.join(cur, "config", "quiz.json"))) return cur;
    cur = path.dirname(cur);
  }
  return process.cwd();
}

export const REPO_ROOT = process.env.QUIZ_APP_ROOT
  ? path.resolve(process.env.QUIZ_APP_ROOT)
  : findRepoRoot(__dirname);
export const CONFIG_DIR = path.join(REPO_ROOT, "config");
export const DATA_DIR = path.join(REPO_ROOT, "data");
export const MEDIA_DIR = path.join(REPO_ROOT, "client", "public", "media");
export const CLIENT_DIST_DIR = path.join(REPO_ROOT, "client", "dist");

export const QUIZ_PATH = path.join(CONFIG_DIR, "quiz.json");
export const TEAMS_PATH = path.join(CONFIG_DIR, "teams.json");
export const SESSION_PATH = path.join(DATA_DIR, "session.json");
export const SESSION_TMP = path.join(DATA_DIR, "session.json.tmp");
