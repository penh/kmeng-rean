import { AUDIO_FILES } from "@/data/audio-manifest.generated";
import { useProgress } from "@/store/progress";
import type { Speech } from "./types";

/**
 * Voice playback. For each clip it plays the recorded file when one exists (see scripts/gen-audio-manifest.mjs)
 * and otherwise falls back to a Khmer text-to-speech voice when the device has one.
 * With neither available it stays silent: the prompt text is always on screen.
 */

let generation = 0;
let cancelCurrent: (() => void) | null = null;

export function stopSpeech(): void {
  generation++;
  cancelCurrent?.();
  cancelCurrent = null;
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

export async function say(parts: Speech | readonly Speech[]): Promise<void> {
  if (typeof window === "undefined") return;
  stopSpeech();
  const mine = generation;
  const { voice, rate } = useProgress.getState().settings;
  if (!voice) return;

  for (const part of Array.isArray(parts) ? parts : [parts as Speech]) {
    if (mine !== generation) return;
    const url = part.audio ? AUDIO_FILES[part.audio] : undefined;
    if (url) {
      const ok = await playFile(url, rate);
      if (ok || mine !== generation) continue;
    }
    await speakTts(part.text, rate);
  }
}

/** Speaks, but resolves after at least `minMs` and at most `maxMs` so game flow never stalls on audio. */
export function sayFor(parts: Speech | readonly Speech[], minMs = 800, maxMs = 4000): Promise<void> {
  return Promise.race([Promise.all([say(parts), wait(minMs)]).then(() => undefined), wait(maxMs)]);
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function playFile(url: string, rate: number): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = new Audio(url);
    audio.playbackRate = rate;
    const finish = (ok: boolean) => {
      audio.onended = audio.onerror = null;
      cancelCurrent = null;
      resolve(ok);
    };
    cancelCurrent = () => {
      audio.pause();
      finish(true);
    };
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);
    audio.play().catch(() => finish(false));
  });
}

/* ----------------------------- Text-to-speech ----------------------------- */

let khmerVoice: SpeechSynthesisVoice | null = null;

function refreshVoices() {
  const voices = window.speechSynthesis?.getVoices() ?? [];
  khmerVoice = voices.find((v) => v.lang.toLowerCase().replace("_", "-").startsWith("km")) ?? null;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
}

export const hasKhmerVoice = () => khmerVoice !== null;

export type VoiceStatus = "ok" | "muted" | "unavailable";

/** Whether these clips can actually be heard: a recorded file or a Khmer TTS voice for each part. */
export function voiceStatus(parts: Speech | readonly Speech[]): VoiceStatus {
  if (!useProgress.getState().settings.voice) return "muted";
  const list = Array.isArray(parts) ? parts : [parts as Speech];
  const playable = list.some((p) => (p.audio && AUDIO_FILES[p.audio]) || khmerVoice);
  return playable ? "ok" : "unavailable";
}
export const recordedClipCount = () => Object.keys(AUDIO_FILES).length;

function speakTts(text: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    // A non-Khmer voice reading Khmer script sounds like noise; better to stay quiet.
    if (!synth || !khmerVoice) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = khmerVoice;
    u.lang = khmerVoice.lang;
    u.rate = 0.85 * rate;
    const timer = setTimeout(done, 1500 + text.length * 300);
    function done() {
      clearTimeout(timer);
      cancelCurrent = null;
      resolve();
    }
    cancelCurrent = done;
    u.onend = done;
    u.onerror = done;
    synth.speak(u);
  });
}
