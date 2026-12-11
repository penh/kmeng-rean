"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getLevel, getWorld, isUnlocked, nextLevel } from "@/data/levels";
import { starsFor } from "@/lib/builders";
import type { Question, World } from "@/lib/types";
import { useHydrated, useProgress } from "@/store/progress";
import { BackButton, Mascot, VoiceToggle } from "@/components/ui/bits";
import { LearnGame } from "./LearnGame";
import { MatchGame } from "./MatchGame";
import { PickGame } from "./PickGame";
import { ResultScreen } from "./ResultScreen";

type Result = { stars: number; sticker: World | null };

export function GameRunner({ levelId }: { levelId: string }) {
  const level = getLevel(levelId);
  const world = level ? getWorld(level.worldId) : undefined;
  const hydrated = useHydrated();
  const stars = useProgress((s) => s.stars);
  const recordResult = useProgress((s) => s.recordResult);

  const [run, setRun] = useState(0);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const mistakes = useRef(0);

  // Questions are random, so build them on the client only (after mount) to keep SSR output stable.
  useEffect(() => {
    if (!level) return;
    setQuestions(level.build());
    setIndex(0);
    setResult(null);
    mistakes.current = 0;
  }, [level, run]);

  const tasks = useMemo(
    () => (questions ?? []).reduce((n, q) => n + (q.type === "match" ? q.pairs.length : 1), 0),
    [questions],
  );

  const onMistake = useCallback(() => {
    mistakes.current += 1;
  }, []);

  const onSolved = useCallback(() => {
    if (!level || !questions) return;
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }
    const earned = starsFor(level.kind, tasks, mistakes.current);
    const { newStickerWorldId } = recordResult(level.id, earned);
    setResult({ stars: earned, sticker: newStickerWorldId ? (getWorld(newStickerWorldId) ?? null) : null });
  }, [level, questions, index, tasks, recordResult]);

  if (!level || !world) return null;

  if (hydrated && !isUnlocked(level, stars)) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-6 p-6 text-center">
        <Mascot message="វគ្គនេះនៅចាក់សោ! បញ្ចប់វគ្គមុនសិន 🔒" />
        <Link href="/map/" className="btn-chunky bg-amber-500">
          <span className="emoji">🗺️</span> ទៅផែនទី
        </Link>
      </main>
    );
  }

  const question = questions?.[index];
  const progress = questions ? (result ? 1 : index / questions.length) : 0;

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-4 p-4 sm:p-6">
      <header className="flex items-center gap-3">
        <BackButton href="/map/" label="ទៅផែនទី" />
        <div className="card flex min-w-0 flex-1 flex-col gap-1.5 px-4 py-2">
          <span className="truncate text-lg font-bold">
            <span className="emoji mr-2">{level.icon}</span>
            {world.title} · {level.title}
          </span>
          <div className="h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress * 100}%`, backgroundColor: world.color }} />
          </div>
        </div>
        <VoiceToggle />
      </header>

      <section className="flex flex-1 items-start justify-center pt-2 sm:items-center sm:pt-0">
        {result ? (
          <ResultScreen stars={result.stars} sticker={result.sticker} next={nextLevel(level)} onReplay={() => setRun((r) => r + 1)} />
        ) : question?.type === "pick" ? (
          <PickGame key={`${run}-${index}`} question={question} onSolved={onSolved} onMistake={onMistake} />
        ) : question?.type === "match" ? (
          <MatchGame key={`${run}-${index}`} question={question} onSolved={onSolved} onMistake={onMistake} />
        ) : question?.type === "learn" ? (
          <LearnGame key={`${run}-${index}`} question={question} onSolved={onSolved} />
        ) : (
          <span className="emoji animate-bounce text-6xl" aria-label="កំពុងផ្ទុក">🐘</span>
        )}
      </section>
    </main>
  );
}
