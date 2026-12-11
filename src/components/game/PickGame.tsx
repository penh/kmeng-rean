"use client";

import { useEffect, useState } from "react";
import { motion, useAnimate } from "motion/react";
import { P, PRAISE } from "@/data/phrases";
import { say, sayFor, stopSpeech } from "@/lib/audio";
import { pickOne } from "@/lib/random";
import { sfx } from "@/lib/sfx";
import type { Choice, PickQuestion } from "@/lib/types";
import { PromptBar } from "@/components/ui/bits";
import { VisualView, type VisualSize } from "./VisualView";

type Props = { question: PickQuestion; onSolved: () => void; onMistake: () => void };

// Columns and max width per tile count, so tiles stay a comfortable size and fit on one screen.
const GRID: Record<number, string> = {
  2: "grid-cols-2 max-w-md",
  3: "grid-cols-3 max-w-xl",
  4: "grid-cols-2 sm:grid-cols-4 max-w-sm sm:max-w-3xl",
  5: "grid-cols-3 sm:grid-cols-5 max-w-3xl",
  6: "grid-cols-3 max-w-lg",
};

export function PickGame({ question, onSolved, onMistake }: Props) {
  const [wrong, setWrong] = useState<ReadonlySet<string>>(new Set());
  const [solved, setSolved] = useState(false);
  const many = question.choices.length > 6;
  const tileSize: VisualSize = many ? "sm" : "md";

  useEffect(() => {
    void say(question.prompt);
    return () => stopSpeech();
  }, [question]);

  async function choose(choice: Choice): Promise<boolean> {
    if (solved) return true;
    if (choice.id === question.answerId) {
      setSolved(true);
      sfx.correct();
      await sayFor([...(choice.speak ?? []), pickOne(PRAISE)], 1100);
      onSolved();
      return true;
    }
    sfx.wrong();
    onMistake();
    setWrong((w) => new Set(w).add(choice.id));
    void say([P.tryAgain, ...question.prompt]);
    return false;
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <PromptBar prompt={question.prompt} />

      {question.promptVisual && (
        <motion.div
          key={JSON.stringify(question.promptVisual)}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="card grid min-h-36 min-w-36 place-items-center p-4"
        >
          <VisualView visual={question.promptVisual} size="lg" />
        </motion.div>
      )}

      <div className={`grid w-full gap-3 sm:gap-4 ${GRID[question.choices.length] ?? "grid-cols-4 sm:grid-cols-5 max-w-3xl"}`}>
        {question.choices.map((c, i) => (
          <ChoiceTile
            key={c.id}
            choice={c}
            index={i}
            size={tileSize}
            state={solved ? (c.id === question.answerId ? "correct" : "faded") : wrong.has(c.id) ? "wrong" : "idle"}
            onChoose={choose}
          />
        ))}
      </div>
    </div>
  );
}

type TileState = "idle" | "wrong" | "correct" | "faded";

function ChoiceTile({
  choice,
  index,
  size,
  state,
  onChoose,
}: {
  choice: Choice;
  index: number;
  size: VisualSize;
  state: TileState;
  onChoose: (c: Choice) => Promise<boolean>;
}) {
  const [scope, animate] = useAnimate<HTMLButtonElement>();

  async function handle() {
    const ok = await onChoose(choice);
    if (!ok && scope.current) void animate(scope.current, { x: [0, -12, 12, -8, 8, 0] }, { duration: 0.45 });
  }

  const ring =
    state === "correct"
      ? "ring-8 ring-green-400 bg-green-50"
      : state === "wrong"
        ? "opacity-50"
        : state === "faded"
          ? "opacity-30"
          : "";

  return (
    <motion.button
      ref={scope}
      type="button"
      onClick={handle}
      initial={{ y: 30, opacity: 0 }}
      animate={state === "correct" ? { scale: [1, 1.15, 1], y: 0, opacity: 1 } : { y: 0, opacity: 1 }}
      transition={{
        delay: state === "idle" ? index * 0.04 : 0,
        type: "spring",
        bounce: 0.4,
        // Springs only support two keyframes; the 3-step "pop" on a correct answer needs a tween.
        scale: { type: "tween", ease: "easeOut", duration: 0.4 },
      }}
      whileTap={{ scale: 0.92 }}
      aria-label={choice.label ?? choice.speak?.map((s) => s.text).join(" ") ?? choice.id}
      className={`card flex aspect-square min-h-20 flex-col items-center justify-center gap-1 p-2 transition-colors ${ring}`}
    >
      <VisualView visual={choice.visual} size={size} />
      {choice.label && <span className="text-base font-semibold leading-tight sm:text-lg">{choice.label}</span>}
    </motion.button>
  );
}
