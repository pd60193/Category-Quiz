import { Router } from "express";
import type { AppConfig } from "../../../shared/types.js";

export function configRouter(config: AppConfig): Router {
  const r = Router();
  r.get("/", (_req, res) => {
    res.json(config);
  });
  return r;
}
