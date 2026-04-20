/**
 * Category-specific decorative glyphs. Stylised, single-colour, brass on ink.
 * Falls back to a generic ouroboros if id is unknown.
 */
type GlyphProps = { id: string; size?: number };

export function CategoryGlyph({ id, size = 72 }: GlyphProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 72 72",
    "aria-hidden": true as const,
    style: { display: "block" },
  };

  if (id === "chemistry") {
    return (
      <svg {...common}>
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <path d="M 28 12 L 28 30 L 16 54 Q 16 60 22 60 L 50 60 Q 56 60 56 54 L 44 30 L 44 12" />
          <line x1="24" y1="12" x2="48" y2="12" strokeWidth="1.8" />
          <path d="M 24 40 Q 36 36 48 40" opacity="0.6" />
          <circle cx="30" cy="48" r="1.6" fill="currentColor" />
          <circle cx="40" cy="46" r="1.2" fill="currentColor" />
          <circle cx="34" cy="54" r="1" fill="currentColor" opacity="0.7" />
        </g>
      </svg>
    );
  }

  if (id === "ciphers") {
    return (
      <svg {...common}>
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          <circle cx="36" cy="36" r="24" opacity="0.4" />
          <circle cx="36" cy="36" r="16" />
          <path d="M 36 20 L 36 52 M 20 36 L 52 36" opacity="0.35" />
          <path d="M 24.6 24.6 L 47.4 47.4 M 47.4 24.6 L 24.6 47.4" opacity="0.35" />
          {/* key shape overlaid */}
          <circle cx="36" cy="28" r="5" />
          <line x1="36" y1="33" x2="36" y2="48" strokeWidth="1.8" />
          <line x1="36" y1="42" x2="42" y2="42" strokeWidth="1.8" />
          <line x1="36" y1="46" x2="40" y2="46" strokeWidth="1.8" />
        </g>
      </svg>
    );
  }

  if (id === "logic") {
    return (
      <svg {...common}>
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          {/* Interlocking logic gates / pentagon */}
          <polygon points="36,10 60,28 50,58 22,58 12,28" />
          <polygon points="36,20 50,30 44,48 28,48 22,30" opacity="0.5" />
          <line x1="36" y1="10" x2="36" y2="48" opacity="0.35" />
          <line x1="12" y1="28" x2="50" y2="58" opacity="0.25" />
          <line x1="60" y1="28" x2="22" y2="58" opacity="0.25" />
          <circle cx="36" cy="34" r="2.2" fill="currentColor" />
        </g>
      </svg>
    );
  }

  if (id === "literature") {
    return (
      <svg {...common}>
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          {/* Open book */}
          <path d="M 10 18 Q 36 12 36 22 Q 36 12 62 18 L 62 54 Q 36 48 36 58 Q 36 48 10 54 Z" />
          <line x1="36" y1="22" x2="36" y2="58" opacity="0.5" />
          <path d="M 16 26 L 30 24 M 16 32 L 30 30 M 16 38 L 30 36 M 16 44 L 30 42" opacity="0.4" />
          <path d="M 42 24 L 56 26 M 42 30 L 56 32 M 42 36 L 56 38 M 42 42 L 56 44" opacity="0.4" />
          {/* Quill tip */}
          <path d="M 48 14 L 58 4 L 62 8 L 52 18" fill="currentColor" opacity="0.8" stroke="none" />
        </g>
      </svg>
    );
  }

  if (id === "observation") {
    return (
      <svg {...common}>
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
          {/* Magnifying glass */}
          <circle cx="30" cy="30" r="18" />
          <circle cx="30" cy="30" r="12" opacity="0.4" />
          <circle cx="30" cy="30" r="2.4" fill="currentColor" />
          <line x1="42" y1="42" x2="60" y2="60" strokeWidth="3" />
          <line x1="26" y1="22" x2="22" y2="26" opacity="0.6" />
          <line x1="38" y1="38" x2="42" y2="34" opacity="0.3" />
        </g>
      </svg>
    );
  }

  // Fallback — ouroboros
  return (
    <svg {...common}>
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <circle cx="36" cy="36" r="22" />
        <circle cx="36" cy="36" r="10" opacity="0.4" />
      </g>
    </svg>
  );
}
