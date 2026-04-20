import type { Transition, Variants } from "framer-motion";

type Kind = "fog" | "page-turn";

const silk: Transition = { duration: 0.55, ease: [0.22, 1, 0.36, 1] };
const paper: Transition = { duration: 0.75, ease: [0.22, 1, 0.36, 1] };

export const fog: Variants = {
  initial: { opacity: 0, y: 14, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: silk },
  exit: { opacity: 0, y: -8, filter: "blur(8px)", transition: { ...silk, duration: 0.4 } },
};

export const pageTurn: Variants = {
  initial: {
    opacity: 0,
    rotateY: -18,
    transformPerspective: 1400,
    transformOrigin: "left center",
    x: 40,
  },
  animate: {
    opacity: 1,
    rotateY: 0,
    x: 0,
    transition: paper,
  },
  exit: {
    opacity: 0,
    rotateY: 12,
    transformOrigin: "right center",
    x: -30,
    transition: { ...paper, duration: 0.5 },
  },
};

export function pickTransition(path: string): Kind {
  // Major route changes (into/out of question view or review recap) get the
  // book-page-turn. Everything else fades through fog.
  if (path.startsWith("/q/")) return "page-turn";
  if (path.startsWith("/review/")) return "page-turn";
  return "fog";
}

export const variantsByKind: Record<Kind, Variants> = {
  fog,
  "page-turn": pageTurn,
};
