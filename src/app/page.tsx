"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { P } from "@/data/phrases";
import { say } from "@/lib/audio";
import { Mascot } from "@/components/ui/bits";

const FLOATING = ["ក", "ខ", "គ", "🎨", "🐶", "🚦", "១", "២", "៣"];

export default function Home() {
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-3xl flex-col items-center justify-center gap-8 overflow-hidden p-6 text-center">
      {FLOATING.map((t, i) => (
        <motion.span
          key={t}
          aria-hidden
          className="khmer-glyph emoji pointer-events-none absolute text-4xl font-bold text-amber-500/40 sm:text-6xl"
          style={{ left: `${(i * 37) % 90}%`, top: `${(i * 53) % 85}%` }}
          animate={{ y: [0, -16, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.3 }}
        >
          {t}
        </motion.span>
      ))}

      <motion.h1
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.5 }}
        className="khmer-glyph text-6xl font-extrabold text-orange-500 drop-shadow-[0_4px_0_#fde68a] sm:text-8xl"
      >
        រៀន ក ខ គ
      </motion.h1>

      <button type="button" onClick={() => void say(P.hello)} aria-label="និយាយសួស្តី">
        <Mascot message={P.hello.text} size="text-8xl" />
      </button>

      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 1.8 }}>
        <Link href="/map/" className="btn-chunky bg-green-500 px-12 py-5 text-4xl">
          <span className="emoji">▶️</span> លេង
        </Link>
      </motion.div>

      <nav className="flex gap-4">
        <Link href="/stickers/" className="btn-chunky bg-pink-500">
          <span className="emoji">🏅</span> ស្ទីគ័រ
        </Link>
        <Link href="/parents/" className="btn-chunky bg-slate-500">
          <span className="emoji">👨‍👩‍👧</span> ឪពុកម្តាយ
        </Link>
      </nav>
    </main>
  );
}
