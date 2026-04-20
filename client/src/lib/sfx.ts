// Sound effects + ambient audio for the Gaslit Victorian Noir theme.
//
// Ambient audio expects a user-supplied loop at /media/ambient-home.mp3
// (crackling fireplace + rain, any length; will loop). If the file is
// missing the ambient layer silently no-ops — the rest of the audio
// system still works.

const STORAGE_KEY = "category-quiz.sfx.muted";
const AMBIENT_SRC = "/media/ambient-home.mp3";
const AMBIENT_VOLUME = 0.35;

type ChimeKind = "stamp" | "commit";

let muted = readMutedPref();
let ambient: HTMLAudioElement | null = null;
let ambientDesired = false;
let audioCtx: AudioContext | null = null;
const listeners = new Set<() => void>();

function readMutedPref(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeMutedPref(value: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
  } catch {
    /* ignore */
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function notify() {
  listeners.forEach((fn) => fn());
}

export function isMuted(): boolean {
  return muted;
}

export function subscribeMuted(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setMuted(value: boolean) {
  if (muted === value) return;
  muted = value;
  writeMutedPref(value);
  if (muted) {
    stopAmbientPlayback();
  } else if (ambientDesired) {
    void startAmbientPlayback();
  }
  notify();
}

export function toggleMuted() {
  setMuted(!muted);
}

async function startAmbientPlayback() {
  if (muted) return;
  if (!ambient) {
    ambient = new Audio(AMBIENT_SRC);
    ambient.loop = true;
    ambient.preload = "auto";
    ambient.volume = AMBIENT_VOLUME;
  }
  try {
    await ambient.play();
  } catch {
    // Autoplay blocked — will retry on next user interaction via resumeIfDesired().
  }
}

function stopAmbientPlayback() {
  if (!ambient) return;
  ambient.pause();
}

export function startAmbient() {
  ambientDesired = true;
  void startAmbientPlayback();
}

export function stopAmbient() {
  ambientDesired = false;
  stopAmbientPlayback();
}

export function resumeAmbientIfDesired() {
  if (ambientDesired && !muted) {
    void startAmbientPlayback();
  }
}

export function chime(kind: ChimeKind) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  if (kind === "stamp") {
    // Wax-seal thud: low sine blip with quick decay.
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.35, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (kind === "commit") {
    // Brass bell: two sine partials, gentle decay.
    [523.25, 784].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      const peak = i === 0 ? 0.18 : 0.09;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  }
}
