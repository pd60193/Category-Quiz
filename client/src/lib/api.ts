import type { AppConfig, Batch, Session } from "../../../shared/types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return (await res.json()) as T;
}

export const api = {
  getConfig: () => request<AppConfig>("/api/config"),
  getSession: () => request<Session>("/api/state"),
  setBatch: (questionIds: string[]) =>
    request<Session>("/api/state/batch", {
      method: "POST",
      body: JSON.stringify({ questionIds }),
    }),
  ask: (questionId: string) =>
    request<Session>("/api/state/ask", {
      method: "POST",
      body: JSON.stringify({ questionId }),
    }),
  mark: (marks: Record<string, Record<string, boolean | null>>) =>
    request<{ session: Session; batch: Batch }>("/api/state/mark", {
      method: "POST",
      body: JSON.stringify({ marks }),
    }),
  reset: () => request<Session>("/api/state/reset", { method: "POST" }),
};
