import type { ReactNode } from "react";
import { Filigree } from "../assets/Filigree";
import "./BrassPanel.css";

type Props = {
  children: ReactNode;
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  variant?: "default" | "ledger" | "case-file";
  filigreeSize?: number;
};

export function BrassPanel({
  children,
  as = "section",
  className = "",
  variant = "default",
  filigreeSize = 48,
}: Props) {
  const Tag = as as "section";
  return (
    <Tag className={`brass-panel brass-panel--${variant} ${className}`}>
      <span className="brass-panel__corner brass-panel__corner--tl">
        <Filigree corner="tl" size={filigreeSize} />
      </span>
      <span className="brass-panel__corner brass-panel__corner--tr">
        <Filigree corner="tr" size={filigreeSize} />
      </span>
      <span className="brass-panel__corner brass-panel__corner--bl">
        <Filigree corner="bl" size={filigreeSize} />
      </span>
      <span className="brass-panel__corner brass-panel__corner--br">
        <Filigree corner="br" size={filigreeSize} />
      </span>
      <div className="brass-panel__body">{children}</div>
    </Tag>
  );
}
