import "./WaxSeal.css";

type Props = {
  label: string;
  color?: string;
  size?: number;
};

/**
 * Circular wax seal. `label` is a short monogram or rank digit.
 * Used as a team medallion in the leaderboard.
 */
export function WaxSeal({ label, color = "var(--burgundy)", size = 64 }: Props) {
  return (
    <span
      className="wax-seal"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 30%, ${mixLighter(color)}, ${color} 60%, ${mixDarker(color)} 100%)`,
      }}
      aria-hidden="true"
    >
      <span className="wax-seal__rim" />
      <span className="wax-seal__label">{label}</span>
    </span>
  );
}

// Lightweight color-manipulation helpers — we avoid a dep here; rough visual blend.
function mixLighter(c: string) {
  return `color-mix(in oklab, ${c}, #ffffff 22%)`;
}
function mixDarker(c: string) {
  return `color-mix(in oklab, ${c}, #000000 42%)`;
}
