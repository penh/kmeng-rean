"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { WORLDS, isUnlocked, isWorldComplete } from "@/data/levels";
import { useHydrated, useProgress } from "@/store/progress";
import { BackButton, Stars, VoiceToggle } from "@/components/ui/bits";

export default function MapPage() {
  const hydrated = useHydrated();
  const stars = useProgress((s) => s.stars);
  const total = Object.values(stars).reduce((a, b) => a + b, 0);

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-4 pb-16 sm:p-6">
      <header className="flex items-center gap-3">
        <BackButton href="/" label="ទំព័រដើម" />
        <h1 className="card flex-1 px-4 py-3 text-2xl font-bold sm:text-3xl">
          <span className="emoji mr-2">🗺️</span>ផែនទីវគ្គ
        </h1>
        <div className="card flex h-14 items-center gap-1 px-4 text-xl font-bold" aria-label={`ផ្កាយសរុប ${total}`}>
          <span className="emoji">⭐</span> {hydrated ? total : "–"}
        </div>
        <VoiceToggle />
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {WORLDS.map((w, wi) => {
          const done = hydrated && isWorldComplete(w, stars);
          return (
            <motion.section
              key={w.id}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: wi * 0.04 }}
              className="card overflow-hidden"
            >
              <h2 className="flex items-center gap-3 px-5 py-3 text-2xl font-bold text-white" style={{ backgroundColor: w.color }}>
                <span className="khmer-glyph emoji grid size-12 place-items-center rounded-2xl bg-white/25 text-3xl">{w.icon}</span>
                <span className="khmer-glyph flex-1">{w.title}</span>
                <span className={`emoji text-3xl ${done ? "" : "opacity-30 grayscale"}`} title="ស្ទីគ័រ">
                  {w.sticker}
                </span>
              </h2>

              <ol className="flex flex-wrap gap-3 p-4">
                {w.levels.map((l, li) => {
                  const open = hydrated && isUnlocked(l, stars);
                  const got = stars[l.id] ?? 0;
                  const body = (
                    <>
                      <span className="emoji text-3xl">{open ? l.icon : "🔒"}</span>
                      <span className="text-sm font-semibold leading-tight">{l.title}</span>
                      <Stars count={got} size="text-xs" />
                    </>
                  );
                  const cls = "flex w-24 flex-col items-center gap-1 rounded-2xl p-2 text-center transition";
                  return (
                    <li key={l.id}>
                      {open ? (
                        <Link
                          href={`/play/${l.id}/`}
                          className={`${cls} bg-white shadow-[0_4px_0_rgba(0,0,0,0.1)] ring-2 hover:-translate-y-0.5 active:translate-y-0.5`}
                          style={{ ["--tw-ring-color" as string]: w.color }}
                          aria-label={`វគ្គ ${li + 1}: ${l.title}`}
                        >
                          {body}
                        </Link>
                      ) : (
                        <div className={`${cls} bg-slate-100 opacity-60`} aria-label={`វគ្គ ${li + 1}: ចាក់សោ`}>
                          {body}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </motion.section>
          );
        })}
      </div>
    </main>
  );
}
