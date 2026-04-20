import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { MediaItem } from "../../../shared/types";
import "./MediaGallery.css";

type Props = { items: MediaItem[] };

export function MediaGallery({ items }: Props) {
  if (!items || items.length === 0) return null;
  const layout = items.length > 1 ? "grid" : "single";
  return (
    <div className={`media-gallery media-gallery--${layout}`}>
      {items.map((item, i) => (
        <figure key={i} className="media-gallery__item">
          {item.type === "image" && (
            <img
              className="media-gallery__image"
              src={item.src}
              alt={item.caption ?? "evidence"}
            />
          )}
          {item.type === "audio" && <AudioPlayer src={item.src} />}
          {item.type === "video" && <VideoPlayer src={item.src} />}
          {item.caption && (
            <figcaption className="media-gallery__caption">{item.caption}</figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function useMediaPlayer<T extends HTMLMediaElement>() {
  const ref = useRef<T | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setTime(el.currentTime);
    const onLoaded = () => setDuration(el.duration);
    const onVolume = () => setMuted(el.muted);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("timeupdate", onTime);
    el.addEventListener("loadedmetadata", onLoaded);
    el.addEventListener("volumechange", onVolume);
    setMuted(el.muted);
    if (!Number.isNaN(el.duration)) setDuration(el.duration);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("loadedmetadata", onLoaded);
      el.removeEventListener("volumechange", onVolume);
    };
  }, []);

  const toggle = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
  }, []);

  const seek = useCallback((t: number) => {
    const el = ref.current;
    if (!el) return;
    el.currentTime = t;
  }, []);

  const toggleMute = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = !el.muted;
  }, []);

  return { ref, playing, time, duration, muted, toggle, seek, toggleMute };
}

type ControlsProps = {
  playing: boolean;
  time: number;
  duration: number;
  muted: boolean;
  onToggle: () => void;
  onSeek: (t: number) => void;
  onMute: () => void;
  variant: "audio" | "video";
};

function PlayerControls(p: ControlsProps) {
  const pct = p.duration > 0 ? (p.time / p.duration) * 100 : 0;
  const seekStyle = { "--seek-pct": `${pct}%` } as CSSProperties;
  return (
    <div className={`player-controls player-controls--${p.variant}`}>
      <button
        type="button"
        className="player-controls__btn player-controls__btn--play"
        onClick={p.onToggle}
        aria-label={p.playing ? "pause" : "play"}
      >
        {p.playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <input
        type="range"
        className="player-controls__seek"
        min={0}
        max={p.duration || 0}
        step={0.01}
        value={p.time}
        onChange={(e) => p.onSeek(Number.parseFloat(e.target.value))}
        style={seekStyle}
        aria-label="seek"
      />
      <span className="player-controls__time">
        {formatTime(p.time)} <span className="player-controls__time-sep">/</span>{" "}
        {formatTime(p.duration)}
      </span>
      <button
        type="button"
        className="player-controls__btn player-controls__btn--mute"
        onClick={p.onMute}
        aria-label={p.muted ? "unmute" : "mute"}
      >
        {p.muted ? <MuteIcon /> : <VolumeIcon />}
      </button>
    </div>
  );
}

function AudioPlayer({ src }: { src: string }) {
  const m = useMediaPlayer<HTMLAudioElement>();
  return (
    <div className="media-player media-player--audio">
      <div className="media-player__placard">
        <span className="media-player__rune">♪</span>
        <span className="media-player__label">phonograph cylinder</span>
      </div>
      <audio ref={m.ref} src={src} preload="metadata" />
      <PlayerControls
        variant="audio"
        playing={m.playing}
        time={m.time}
        duration={m.duration}
        muted={m.muted}
        onToggle={m.toggle}
        onSeek={m.seek}
        onMute={m.toggleMute}
      />
    </div>
  );
}

function VideoPlayer({ src }: { src: string }) {
  const m = useMediaPlayer<HTMLVideoElement>();
  return (
    <div className="media-player media-player--video">
      <div className="media-player__screen" onClick={m.toggle} role="presentation">
        <video ref={m.ref} src={src} preload="metadata" />
        {!m.playing && (
          <div className="media-player__overlay">
            <div className="media-player__overlay-btn" aria-hidden="true">
              <PlayIcon />
            </div>
          </div>
        )}
      </div>
      <PlayerControls
        variant="video"
        playing={m.playing}
        time={m.time}
        duration={m.duration}
        muted={m.muted}
        onToggle={m.toggle}
        onSeek={m.seek}
        onMute={m.toggleMute}
      />
    </div>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M3 2 L13 8 L3 14 Z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <rect x="3" y="2" width="3.5" height="12" fill="currentColor" />
      <rect x="9.5" y="2" width="3.5" height="12" fill="currentColor" />
    </svg>
  );
}

function VolumeIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path
        d="M2 6 H5 L9 2 V14 L5 10 H2 Z"
        fill="currentColor"
      />
      <path
        d="M11 5 Q13 8 11 11"
        stroke="currentColor"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MuteIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M2 6 H5 L9 2 V14 L5 10 H2 Z" fill="currentColor" />
      <path
        d="M11 5 L15 11 M15 5 L11 11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
