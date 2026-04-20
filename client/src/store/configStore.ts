import { create } from "zustand";
import type { AppConfig } from "../../../shared/types";
import { api } from "../lib/api";

type ConfigState = {
  config: AppConfig | null;
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;
  load: () => Promise<void>;
};

export const useConfigStore = create<ConfigState>((set, get) => ({
  config: null,
  status: "idle",
  error: null,
  load: async () => {
    if (get().status === "loading" || get().status === "ready") return;
    set({ status: "loading", error: null });
    try {
      const config = await api.getConfig();
      set({ config, status: "ready" });
    } catch (err: unknown) {
      set({ status: "error", error: String(err) });
    }
  },
}));
