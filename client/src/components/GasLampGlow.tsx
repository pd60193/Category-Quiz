import type { ReactNode } from "react";
import "./GasLampGlow.css";

type Props = {
  children: ReactNode;
  className?: string;
  intensity?: "soft" | "medium" | "strong";
};

/**
 * Wraps children with a hover-activated radial brass glow.
 * Combine with position:relative parent to place the glow.
 */
export function GasLampGlow({ children, className = "", intensity = "medium" }: Props) {
  return (
    <div className={`gas-glow gas-glow--${intensity} ${className}`}>
      <div className="gas-glow__halo" aria-hidden="true" />
      <div className="gas-glow__body">{children}</div>
    </div>
  );
}
