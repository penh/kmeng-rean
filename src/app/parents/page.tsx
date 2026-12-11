"use client";

import { useEffect, useState } from "react";
import { WORLDS } from "@/data/levels";
import { hasKhmerVoice, recordedClipCount } from "@/lib/audio";
import { shuffle } from "@/lib/random";
import { useHydrated, useProgress } from "@/store/progress";
import { BackButton } from "@/components/ui/bits";

/** Simple grown-up gate: young children can't yet solve two-digit addition. */
function ParentGate({ onPass }: { onPass: () => void }) {
  const [q, setQ] = useState<{ a: number; b: number; options: number[] } | null>(null);
  const [miss, setMiss] = useState(false);

  useEffect(() => {
    const a = 10 + Math.floor(Math.random() * 20);
    const b = 10 + Math.floor(Math.random() * 20);
    setQ({ a, b, options: shuffle([a + b, a + b + 10, a + b - 7]) });
  }, []);

  if (!q) return null;
  return (
    <div className="card mx-auto flex max-w-md flex-col items-center gap-5 p-8 text-center">
      <h2 className="text-2xl font-bold">សម្រាប់ឪពុកម្តាយ</h2>
      <p className="text-lg">ដើម្បីចូល សូមឆ្លើយ៖</p>
      <p className="text-4xl font-bold">
        {q.a} + {q.b} = ?
      </p>
      <div className="flex gap-3">
        {q.options.map((o) => (
          <button
            key={o}
            type="button"
            className="btn-chunky bg-slate-600"
            onClick={() => (o === q.a + q.b ? onPass() : setMiss(true))}
          >
            {o}
          </button>
        ))}
      </div>
      {miss && <p className="text-red-600">មិនត្រឹមត្រូវ សាកម្តងទៀត</p>}
    </div>
  );
}

export default function ParentsPage() {
  const [unlocked, setUnlocked] = useState(false);
  const hydrated = useHydrated();
  const { stars, stickers, settings, updateSettings, resetProgress } = useProgress();
  const [voiceInfo, setVoiceInfo] = useState({ khmerTts: false, clips: 0 });

  useEffect(() => {
    // Voices load asynchronously in some browsers.
    const t = setTimeout(() => setVoiceInfo({ khmerTts: hasKhmerVoice(), clips: recordedClipCount() }), 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <BackButton href="/" label="ទំព័រដើម" />
        <h1 className="card flex-1 px-4 py-3 text-3xl font-bold">
          <span className="emoji mr-2">👨‍👩‍👧</span>ឪពុកម្តាយ
        </h1>
      </header>

      {!unlocked ? (
        <ParentGate onPass={() => setUnlocked(true)} />
      ) : (
        hydrated && (
          <>
            <section className="card flex flex-col gap-3 p-5">
              <h2 className="text-2xl font-bold">វឌ្ឍនភាព</h2>
              <ul className="flex flex-col gap-2">
                {WORLDS.map((w) => {
                  const got = w.levels.reduce((n, l) => n + (stars[l.id] ?? 0), 0);
                  const max = w.levels.length * 3;
                  return (
                    <li key={w.id} className="flex items-center gap-3">
                      <span className="khmer-glyph w-36 shrink-0 font-semibold">{w.title}</span>
                      <div className="h-4 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full rounded-full" style={{ width: `${(got / max) * 100}%`, backgroundColor: w.color }} />
                      </div>
                      <span className="w-20 text-right tabular-nums">
                        ⭐ {got}/{max}
                      </span>
                      <span className={`emoji ${stickers.includes(w.id) ? "" : "opacity-20 grayscale"}`}>{w.sticker}</span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="card flex flex-col gap-4 p-5 text-lg">
              <h2 className="text-2xl font-bold">ការកំណត់</h2>
              <label className="flex items-center justify-between gap-4">
                សំឡេងណែនាំ
                <input type="checkbox" className="size-6" checked={settings.voice} onChange={(e) => updateSettings({ voice: e.target.checked })} />
              </label>
              <label className="flex items-center justify-between gap-4">
                សំឡេងប្រតិកម្ម (ត្រូវ/ខុស)
                <input type="checkbox" className="size-6" checked={settings.sfx} onChange={(e) => updateSettings({ sfx: e.target.checked })} />
              </label>
              <label className="flex items-center justify-between gap-4">
                ល្បឿននិយាយ ({settings.rate.toFixed(1)}x)
                <input
                  type="range"
                  min={0.7}
                  max={1.2}
                  step={0.1}
                  value={settings.rate}
                  onChange={(e) => updateSettings({ rate: Number(e.target.value) })}
                />
              </label>
              <p className="rounded-xl bg-slate-100 p-3 text-base">
                សំឡេងថតទុក៖ {voiceInfo.clips} ឯកសារ · សំឡេងខ្មែរ (TTS) លើឧបករណ៍នេះ៖ {voiceInfo.khmerTts ? "មាន ✅" : "គ្មាន ❌"}
              </p>
            </section>

            <button
              type="button"
              className="btn-chunky self-start bg-red-500"
              onClick={() => {
                if (window.confirm("លុបវឌ្ឍនភាពទាំងអស់មែនទេ?")) resetProgress();
              }}
            >
              លុបវឌ្ឍនភាព
            </button>
          </>
        )
      )}
    </main>
  );
}
