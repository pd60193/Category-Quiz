import { Router } from "express";
import type { AppConfig, MarkPayload } from "../../../shared/types.js";
import { findQuestion } from "../config.js";
import { getSession, makeBatch, mutate, resetSession } from "../session.js";

export function stateRouter(config: AppConfig): Router {
  const r = Router();

  r.get("/", (_req, res) => {
    res.json(getSession());
  });

  // Replace the current batch selection.
  r.post("/batch", async (req, res) => {
    const questionIds = (req.body?.questionIds ?? []) as string[];
    if (!Array.isArray(questionIds)) {
      return res.status(400).json({ error: "questionIds must be an array" });
    }
    for (const qid of questionIds) {
      if (!findQuestion(config.quiz, qid)) {
        return res.status(400).json({ error: `unknown question id: ${qid}` });
      }
    }
    const s = await mutate((session) => {
      session.currentBatch = questionIds.length > 0 ? questionIds : null;
    });
    res.json(s);
  });

  // Mark a question as asked (revealed to teams).
  r.post("/ask", async (req, res) => {
    const questionId = req.body?.questionId as string | undefined;
    if (!questionId) return res.status(400).json({ error: "questionId required" });
    if (!findQuestion(config.quiz, questionId)) {
      return res.status(400).json({ error: `unknown question id: ${questionId}` });
    }
    const s = await mutate((session) => {
      if (!session.asked.includes(questionId)) session.asked.push(questionId);
    });
    res.json(s);
  });

  // Commit marks for the current batch, compute score deltas, archive batch.
  r.post("/mark", async (req, res) => {
    const body = req.body as MarkPayload | undefined;
    if (!body?.marks) return res.status(400).json({ error: "marks payload required" });

    const session = getSession();
    if (!session.currentBatch || session.currentBatch.length === 0) {
      return res.status(400).json({ error: "no current batch to mark" });
    }

    const batch = makeBatch(config.quiz, config.teams, session.currentBatch, body.marks);

    const updated = await mutate((s) => {
      s.batches.push(batch);
      for (const team of config.teams) {
        s.scores[team.id] = (s.scores[team.id] ?? 0) + (batch.delta[team.id] ?? 0);
      }
      // Ensure asked reflects every question in the batch (safety net).
      for (const qid of batch.questionIds) {
        if (!s.asked.includes(qid)) s.asked.push(qid);
      }
      s.currentBatch = null;
    });

    res.json({ session: updated, batch });
  });

  r.post("/reset", (_req, res) => {
    const s = resetSession(config.teams);
    res.json(s);
  });

  return r;
}
