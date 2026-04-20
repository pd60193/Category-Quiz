import { readFile } from "node:fs/promises";
import type { AppConfig, Quiz, Team, TeamsConfig } from "../../shared/types.js";
import { QUIZ_PATH, TEAMS_PATH } from "./paths.js";

function validateQuiz(q: Quiz): void {
  if (!q.title || typeof q.title !== "string") throw new Error("quiz.title missing");
  if (!Number.isInteger(q.batchSize) || q.batchSize < 1)
    throw new Error("quiz.batchSize must be a positive integer");
  if (!Array.isArray(q.categories) || q.categories.length === 0)
    throw new Error("quiz.categories must be a non-empty array");

  const qIds = new Set<string>();
  for (const cat of q.categories) {
    if (!cat.id) throw new Error("category missing id");
    if (!cat.name) throw new Error(`category ${cat.id} missing name`);
    if (!Array.isArray(cat.questions)) throw new Error(`category ${cat.id} missing questions`);
    for (const question of cat.questions) {
      if (!question.id) throw new Error(`question in ${cat.id} missing id`);
      if (qIds.has(question.id)) throw new Error(`duplicate question id: ${question.id}`);
      qIds.add(question.id);
      if (typeof question.points !== "number")
        throw new Error(`question ${question.id} missing points`);
      if (!question.prompt) throw new Error(`question ${question.id} missing prompt`);
      if (!question.answer) throw new Error(`question ${question.id} missing answer`);
    }
  }
}

function validateTeams(t: TeamsConfig): void {
  if (!Array.isArray(t.teams) || t.teams.length === 0)
    throw new Error("teams array must be non-empty");
  const ids = new Set<string>();
  for (const team of t.teams) {
    if (!team.id) throw new Error("team missing id");
    if (ids.has(team.id)) throw new Error(`duplicate team id: ${team.id}`);
    ids.add(team.id);
    if (!team.name) throw new Error(`team ${team.id} missing name`);
    if (!Array.isArray(team.members)) throw new Error(`team ${team.id} members must be array`);
  }
}

export async function loadConfig(): Promise<AppConfig> {
  const [quizRaw, teamsRaw] = await Promise.all([
    readFile(QUIZ_PATH, "utf8"),
    readFile(TEAMS_PATH, "utf8"),
  ]);
  const quiz = JSON.parse(quizRaw) as Quiz;
  const teams = JSON.parse(teamsRaw) as TeamsConfig;
  validateQuiz(quiz);
  validateTeams(teams);
  return { quiz, teams: teams.teams };
}

export function findQuestion(
  quiz: Quiz,
  questionId: string,
): { question: Quiz["categories"][number]["questions"][number]; category: Quiz["categories"][number] } | null {
  for (const cat of quiz.categories) {
    const q = cat.questions.find((x) => x.id === questionId);
    if (q) return { question: q, category: cat };
  }
  return null;
}

export type { Team };
