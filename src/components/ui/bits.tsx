"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { say } from "@/lib/audio";
import type { Speech } from "@/lib/types";
import { useProgress } from "@/store/progress";

export function Stars({ count, max = 3, size = "text-xl" }: { count: number; max?: number; size?: string }) {
  return (
    <span className={`emoji inline-flex gap-0.5 ${size}`} aria-label={`${count} / ${max} ផ្កាយ`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < count ? "" : "opacity-25 grayscale"}>
          ⭐
        </span>
      ))}
    </span>
  );
}

export function Mascot({ message, size = "text-7xl" }: { message?: string; size?: string }) {
  return (
    <div className="flex items-end gap-3">
      <motion.span
        className={`emoji ${size} drop-shadow-md`}
        animate={{ y: [0, -8, 0], rotate: [0, -4, 0, 4, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden
      >
        🐘
      </motion.span>
      {message && (
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="card relative mb-6 max-w-xs px-4 py-2 text-lg font-semibold"
        >
          {message}
        </motion.div>
      )}
    </div>
  );
}

export function BackButton({ href, label = "ត្រឡប់ក្រោយ" }: { href: string; label?: string }) {
  return (
    <Link href={href} aria-label={label} className="card grid size-14 shrink-0 place-items-center text-3xl active:scale-95">
      <span className="emoji">⬅️</span>
    </Link>
  );
}

export function VoiceToggle() {
  const voice = useProgress((s) => s.settings.voice);
  const update = useProgress((s) => s.updateSettings);
  return (
    <button
      type="button"
      onClick={() => update({ voice: !voice })}
      aria-label={voice ? "បិទសំឡេង" : "បើកសំឡេង"}
      aria-pressed={voice}
      className="card grid size-14 shrink-0 place-items-center text-3xl active:scale-95"
    >
      <span className="emoji">{voice ? "🔊" : "🔇"}</span>
    </button>
  );
}

/** Instruction bar: shows what to do and lets the child hear it again. */
export function PromptBar({ prompt }: { prompt: readonly Speech[] }) {
  return (
    <button
      type="button"
      onClick={() => void say(prompt)}
      className="card mx-auto flex w-full max-w-2xl items-center gap-3 px-4 py-3 text-left active:scale-[0.99]"
      aria-label={`ស្តាប់ម្តងទៀត: ${prompt.map((p) => p.text).join(" ")}`}
    >
      <span className="emoji grid size-12 shrink-0 place-items-center rounded-full bg-amber-300 text-2xl shadow-[0_3px_0_#d97706]">
        🔊
      </span>
      <span className="khmer-glyph text-2xl font-bold sm:text-3xl">{prompt.map((p) => p.text).join(" ")}</span>
    </button>
  );
}
