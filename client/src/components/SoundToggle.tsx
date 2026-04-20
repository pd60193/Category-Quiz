import { useEffect, useState } from "react";
import { isMuted, subscribeMuted, toggleMuted } from "../lib/sfx";
import "./SoundToggle.css";

export function SoundToggle() {
  const [muted, setMutedState] = useState(isMuted);

  useEffect(() => subscribeMuted(() => setMutedState(isMuted())), []);

  return (
    <button
      type="button"
      className={`sound-toggle ${muted ? "is-muted" : "is-on"}`}
      onClick={toggleMuted}
      aria-pressed={!muted}
      aria-label={muted ? "Unmute ambient sound" : "Mute ambient sound"}
      title={muted ? "Sound is muted" : "Ambient: crackling fire & rain"}
    >
      <span className="sound-toggle__icon" aria-hidden="true">
        {muted ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5 6 9H2v6h4l5 4z" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </svg>
        )}
      </span>
      <span className="sound-toggle__label">{muted ? "silent" : "ambient"}</span>
    </button>
  );
}
