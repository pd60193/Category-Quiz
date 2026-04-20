import { create } from "zustand";
import type { Session } from "../../../shared/types";
import { api } from "../lib/api";

const LOCAL_KEY = "category-quiz.session.mirror.v1";

function readMirror(): Session | null {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function writeMirror(session: Session) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(session));
  } catch {
    /* storage full / privacy mode — ignore */
  }
}

type SessionState = {
  session: Session | null;
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;

  load: () => Promise<void>;
  setBatch: (questionIds: string[]) => Promise<void>;
  ask: (questionId: string) => Promise<void>;
  addToBatch: (questionId: string) => Promise<void>;
  toggleBatch: (questionId: string) => Promise<void>;
  clearBatch: () => Promise<void>;
  mark: (marks: Record<string, Record<string, boolean | null>>) => Promise<string>;
  reset: () => Promise<void>;
};

function setSession(set: (partial: Partial<SessionState>) => void, session: Session) {
  writeMirror(session);
  set({ session });
}

export const useSessionStore = create<SessionState>((set, get) => ({
  session: readMirror(),
  status: "idle",
  error: null,

  load: async () => {
    if (get().status === "loading") return;
    set({ status: "loading", error: null });
    try {
      const session = await api.getSession();
      setSession(set, session);
      set({ status: "ready" });
    } catch (err: unknown) {
      set({ status: "error", error: String(err) });
    }
  },

  setBatch: async (questionIds) => {
    const session = await api.setBatch(questionIds);
    setSession(set, session);
  },

  ask: async (questionId) => {
    const session = await api.ask(questionId);
    setSession(set, session);
  },

  addToBatch: async (questionId) => {
    const current = get().session;
    if (current?.asked.includes(questionId)) return;
    if (current?.currentBatch?.includes(questionId)) return;
    const nextBatch = [...(current?.currentBatch ?? []), questionId];
    const afterBatch = await api.setBatch(nextBatch);
    setSession(set, afterBatch);
    const afterAsk = await api.ask(questionId);
    setSession(set, afterAsk);
  },

  toggleBatch: async (questionId) => {
    const current = get().session;
    if (!current) return;
    if (current.asked.includes(questionId)) return;
    const batch = current.currentBatch ?? [];
    const next = batch.includes(questionId)
      ? batch.filter((id) => id !== questionId)
      : [...batch, questionId];
    const session = await api.setBatch(next);
    setSession(set, session);
  },

  clearBatch: async () => {
    const session = await api.setBatch([]);
    setSession(set, session);
  },

  mark: async (marks) => {
    const { session, batch } = await api.mark(marks);
    setSession(set, session);
    return batch.id;
  },

  reset: async () => {
    const session = await api.reset();
    setSession(set, session);
  },
}));
