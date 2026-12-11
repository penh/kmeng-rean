import { useProgress } from "@/store/progress";

/** Small synthesised sound effects (Web Audio), so the app ships without SFX files. */

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call from the first user gesture; iOS keeps Web Audio muted until then. */
export const unlockAudio = () => void audioContext();

function tone(freq: number, at: number, dur: number, type: OscillatorType = "sine", volume = 0.18) {
  const ac = audioContext();
  if (!ac || !useProgress.getState().settings.sfx) return;
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  tap: () => tone(660, 0, 0.08, "triangle", 0.08),
  correct: () => [784, 988, 1319].forEach((f, i) => tone(f, i * 0.09, 0.25, "triangle")),
  // Deliberately soft and short: a wrong answer should not feel like punishment.
  wrong: () => [330, 262].forEach((f, i) => tone(f, i * 0.12, 0.18, "sine", 0.1)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, "triangle", 0.16)),
};
