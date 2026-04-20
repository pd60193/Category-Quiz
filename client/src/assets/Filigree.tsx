/**
 * A brass filigree corner ornament. The base shape is drawn in the
 * top-left orientation; apply `corner` prop to rotate/mirror into position.
 */
type Corner = "tl" | "tr" | "bl" | "br";

const TRANSFORMS: Record<Corner, string> = {
  tl: "",
  tr: "scale(-1,1)",
  bl: "scale(1,-1)",
  br: "scale(-1,-1)",
};

export function Filigree({
  corner = "tl",
  size = 72,
  stroke = "var(--brass)",
}: {
  corner?: Corner;
  size?: number;
  stroke?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      aria-hidden="true"
      style={{
        transform: TRANSFORMS[corner],
        transformOrigin: "center",
        display: "block",
      }}
    >
      <g fill="none" stroke={stroke} strokeWidth="1.2" strokeLinecap="round">
        {/* L-bracket */}
        <path d="M 6 36 L 6 6 L 36 6" />
        {/* Outer sweep */}
        <path d="M 10 30 Q 10 10 30 10" opacity="0.7" />
        {/* Inner scroll */}
        <path d="M 14 22 Q 14 14 22 14 Q 28 14 28 20 Q 28 24 24 24 Q 21 24 21 21" opacity="0.9" />
        {/* Fleur points */}
        <circle cx="6" cy="6" r="1.4" fill={stroke} stroke="none" />
        <circle cx="36" cy="6" r="1.0" fill={stroke} stroke="none" opacity="0.7" />
        <circle cx="6" cy="36" r="1.0" fill={stroke} stroke="none" opacity="0.7" />
        <circle cx="22" cy="22" r="0.9" fill={stroke} stroke="none" />
        {/* Connecting tendril */}
        <path d="M 36 6 Q 50 6 58 12" opacity="0.4" />
        <path d="M 6 36 Q 6 50 12 58" opacity="0.4" />
      </g>
    </svg>
  );
}
