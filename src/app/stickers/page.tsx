"use client";

import { motion } from "motion/react";
import { WORLDS } from "@/data/levels";
import { useHydrated, useProgress } from "@/store/progress";
import { BackButton } from "@/components/ui/bits";

export default function StickersPage() {
  const hydrated = useHydrated();
  const stickers = useProgress((s) => s.stickers);

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <BackButton href="/" label="ទំព័រដើម" />
        <h1 className="card flex-1 px-4 py-3 text-3xl font-bold">
          <span className="emoji mr-2">🏅</span>សៀវភៅស្ទីគ័រ
        </h1>
      </header>

      <p className="text-center text-xl">
        បញ្ចប់គ្រប់វគ្គក្នុងពិភពមួយ ដើម្បីទទួលបានស្ទីគ័រ! ({hydrated ? stickers.length : 0}/{WORLDS.length})
      </p>

      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4">
        {WORLDS.map((w, i) => {
          const owned = hydrated && stickers.includes(w.id);
          return (
            <motion.div
              key={w.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring" }}
              className="card flex aspect-square flex-col items-center justify-center gap-2 p-2 text-center"
            >
              <span className={`emoji text-6xl ${owned ? "" : "opacity-20 grayscale"}`}>{owned ? w.sticker : "❔"}</span>
              <span className="khmer-glyph text-sm font-semibold sm:text-base">{w.title}</span>
            </motion.div>
          );
        })}
      </div>
    </main>
  );
}
