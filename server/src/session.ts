import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Batch, Mark, Quiz, Session, Team } from "../../shared/types.js";
import { DATA_DIR, SESSION_PATH, SESSION_TMP } from "./paths.js";
import { findQuestion } from "./config.js";

function defaultSession(teams: Team[]): Session {
  const scores: Record<string, number> = {};
  for (const t of teams) scores[t.id] = 0;
  return { asked: [], scores, batches: [], currentBatch: null };
}

let cached: Session | null = null;
let writeLock: Promise<void> = Promise.resolve();

export async function loadSession(teams: Team[]): Promise<Session> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await readFile(SESSION_PATH, "utf8");
    const parsed = JSON.parse(raw) as Session;
    // Ensure every configured team has a score entry (handles teams added after session started)
    for (const t of teams) {
      if (parsed.scores[t.id] === undefined) parsed.scores[t.id] = 0;
    }
    cached = parsed;
    return parsed;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
      const fresh = defaultSession(teams);
      cached = fresh;
      await persist(fresh);
      return fresh;
    }
    throw err;
  }
}

export function getSession(): Session {
  if (!cached) throw new Error("session not loaded — call loadSession() on boot");
  return cached;
}

async function persist(session: Session): Promise<void> {
  // Atomic write: write to temp, then rename.
  writeLock = writeLock.then(async () => {
    await mkdir(path.dirname(SESSION_TMP), { recursive: true });
    await writeFile(SESSION_TMP, JSON.stringify(session, null, 2), "utf8");
    await rename(SESSION_TMP, SESSION_PATH);
  });
  await writeLock;
}

export async function mutate(fn: (s: Session) => void | Promise<void>): Promise<Session> {
  const s = getSession();
  await fn(s);
  cached = s;
  await persist(s);
  return s;
}

export function computeBatchDelta(
  quiz: Quiz,
  teams: Team[],
  questionIds: string[],
  marks: Record<string, Record<string, Mark>>,
): Record<string, number> {
  const delta: Record<string, number> = {};
  for (const team of teams) delta[team.id] = 0;
  for (const qid of questionIds) {
    const found = findQuestion(quiz, qid);
    if (!found) continue;
    const { question } = found;
    const neg = question.negativePoints ?? 0;
    for (const team of teams) {
      const mark = marks[team.id]?.[qid];
      if (mark === true) delta[team.id] += question.points;
      else if (mark === false) delta[team.id] -= neg;
      // null or undefined → no change
    }
  }
  return delta;
}

export function makeBatch(
  quiz: Quiz,
  teams: Team[],
  questionIds: string[],
  marks: Record<string, Record<string, Mark>>,
): Batch {
  const delta = computeBatchDelta(quiz, teams, questionIds, marks);
  return {
    id: `batch-${Date.now()}`,
    questionIds,
    marks,
    delta,
    at: Date.now(),
  };
}

export function resetSession(teams: Team[]): Session {
  const fresh = defaultSession(teams);
  cached = fresh;
  void persist(fresh);
  return fresh;
}
