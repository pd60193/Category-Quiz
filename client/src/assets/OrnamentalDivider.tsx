/**
 * Decorative chapter divider — a horizontal scroll with a centred diamond.
 */
export function OrnamentalDivider({ width = 380 }: { width?: number }) {
  return (
    <svg
      width={width}
      height="24"
      viewBox="0 0 380 24"
      aria-hidden="true"
      style={{ display: "block", margin: "0 auto" }}
    >
      <g stroke="var(--brass)" fill="none" strokeLinecap="round">
        <line x1="20" y1="12" x2="160" y2="12" strokeWidth="0.8" opacity="0.35" />
        <line x1="220" y1="12" x2="360" y2="12" strokeWidth="0.8" opacity="0.35" />
        <line x1="60" y1="12" x2="150" y2="12" strokeWidth="1.4" />
        <line x1="230" y1="12" x2="320" y2="12" strokeWidth="1.4" />
        <path d="M 150 12 Q 160 12 160 6 Q 160 12 170 12" />
        <path d="M 210 12 Q 220 12 220 6 Q 220 12 230 12" />
        <path
          d="M 190 4 L 198 12 L 190 20 L 182 12 Z"
          fill="var(--brass)"
          stroke="var(--brass-hi)"
          strokeWidth="0.8"
        />
        <circle cx="190" cy="12" r="1.2" fill="var(--ink)" stroke="none" />
        <circle cx="40" cy="12" r="1.6" fill="var(--brass)" stroke="none" opacity="0.6" />
        <circle cx="340" cy="12" r="1.6" fill="var(--brass)" stroke="none" opacity="0.6" />
      </g>
    </svg>
  );
}
