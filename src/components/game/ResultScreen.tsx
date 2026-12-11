"use client";

import Link from "next/link";
import { useEffect } from "react";
import { motion } from "motion/react";
import { P } from "@/data/phrases";
import { say } from "@/lib/audio";
import { sfx } from "@/lib/sfx";
import type { Level, World } from "@/lib/types";

type Props = {
  stars: number;
  sticker: World | null;
  next: Level | undefined;
  onReplay: () => void;
};

export function ResultScreen({ stars, sticker, next, onReplay }: Props) {
  useEffect(() => {
    sfx.win();
    void say(sticker ? [P.levelDone, P.newSticker] : [P.levelDone]);
    let cancelled = false;
    void import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;
      confetti({ particleCount: 140, spread: 80, origin: { y: 0.6 } });
      if (sticker) setTimeout(() => confetti({ particleCount: 200, spread: 120, origin: { y: 0.4 } }), 700);
    });
    return () => {
      cancelled = true;
    };
  }, [sticker]);

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="card mx-auto flex w-full max-w-md flex-col items-center gap-6 px-6 py-10 text-center"
      role="status"
    >
      <h2 className="khmer-glyph text-4xl font-bold">ពូកែណាស់!</h2>

      <div className="emoji flex gap-2 text-6xl" aria-label={`${stars} ផ្កាយ`}>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3 + i * 0.25, type: "spring", bounce: 0.6 }}
            className={i < stars ? "" : "opacity-20 grayscale"}
          >
            ⭐
          </motion.span>
        ))}
      </div>

      {sticker && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="flex flex-col items-center gap-1 rounded-3xl bg-amber-100 px-6 py-4"
        >
          <span className="emoji text-7xl">{sticker.sticker}</span>
          <span className="text-lg font-semibold">ស្ទីគ័រថ្មី! — {sticker.title}</span>
        </motion.div>
      )}

      <div className="flex w-full flex-col gap-3">
        {next && (
          <Link href={`/play/${next.id}/`} className="btn-chunky bg-green-500 text-2xl">
            <span className="emoji">▶️</span> វគ្គបន្ទាប់
          </Link>
        )}
        <div className="flex gap-3">
          <button type="button" onClick={onReplay} className="btn-chunky flex-1 bg-sky-500">
            <span className="emoji">🔁</span> ម្តងទៀត
          </button>
          <Link href="/map/" className="btn-chunky flex-1 bg-amber-500">
            <span className="emoji">🗺️</span> ផែនទី
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
