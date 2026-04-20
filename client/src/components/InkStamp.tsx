import type { ReactNode } from "react";
import "./InkStamp.css";

type Props = {
  children: ReactNode;
  angle?: number;
  tone?: "sepia" | "burgundy" | "absinthe";
  size?: "sm" | "md" | "lg";
};

/**
 * Rubber-stamp style annotation, e.g. "SOLVED", "CASE CLOSED".
 * Slight rotation + ink-bleed shadow.
 */
export function InkStamp({ children, angle = -7, tone = "sepia", size = "md" }: Props) {
  return (
    <span
      className={`ink-stamp ink-stamp--${tone} ink-stamp--${size}`}
      style={{ transform: `rotate(${angle}deg)` }}
    >
      {children}
    </span>
  );
}
