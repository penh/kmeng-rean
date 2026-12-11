"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { say, stopSpeech } from "@/lib/audio";
import { sfx } from "@/lib/sfx";
import type { LearnQuestion } from "@/lib/types";
import { PromptBar } from "@/components/ui/bits";
import { VisualView } from "./VisualView";

/** Flash-card lesson: one big card at a time, tap to hear it, arrows to move on. */
export function LearnGame({ question, onSolved }: { question: LearnQuestion; onSolved: () => void }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const card = question.cards[index]!;
  const last = index === question.cards.length - 1;

  useEffect(() => {
    void say(index === 0 ? [...question.prompt, ...card.speak] : card.speak);
  }, [index, card, question.prompt]);
  useEffect(() => () => stopSpeech(), []);

  const go = (delta: number) => {
    sfx.tap();
    if (delta > 0 && last) return onSolved();
    setDirection(delta);
    setIndex((i) => Math.min(Math.max(i + delta, 0), question.cards.length - 1));
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <PromptBar prompt={question.prompt} />

      <div className="relative flex w-full max-w-2xl items-center justify-center gap-3">
        <NavButton label="មុន" emoji="◀️" disabled={index === 0} onClick={() => go(-1)} />

        <div className="relative grid min-h-80 flex-1 place-items-center overflow-hidden">
          <AnimatePresence mode="popLayout" custom={direction} initial={false}>
            <motion.button
              key={card.id}
              type="button"
              custom={direction}
              initial={{ x: direction * 200, opacity: 0, rotate: direction * 8 }}
              animate={{ x: 0, opacity: 1, rotate: 0 }}
              exit={{ x: direction * -200, opacity: 0, rotate: direction * -8 }}
              transition={{ type: "spring", bounce: 0.35, duration: 0.5 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => void say(card.speak)}
              aria-label={`ស្តាប់: ${card.caption}`}
              className="card flex w-full max-w-sm flex-col items-center gap-4 px-6 py-8"
            >
              <VisualView visual={card.visual} size="lg" />
              {card.extra && <VisualView visual={card.extra} size="md" />}
              <span className="khmer-glyph text-3xl font-bold">{card.caption}</span>
            </motion.button>
          </AnimatePresence>
        </div>

        <NavButton label={last ? "រួចរាល់" : "បន្ទាប់"} emoji={last ? "✅" : "▶️"} onClick={() => go(1)} highlight={last} />
      </div>

      <div className="flex flex-wrap justify-center gap-2" aria-hidden>
        {question.cards.map((c, i) => (
          <span key={c.id} className={`size-3 rounded-full transition-all ${i === index ? "w-8 bg-amber-500" : i < index ? "bg-amber-300" : "bg-white"}`} />
        ))}
      </div>
    </div>
  );
}

function NavButton({ label, emoji, onClick, disabled, highlight }: { label: string; emoji: string; onClick: () => void; disabled?: boolean; highlight?: boolean }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      whileTap={{ scale: 0.9 }}
      animate={highlight ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      transition={highlight ? { repeat: Infinity, duration: 1.2 } : {}}
      className="card grid size-16 shrink-0 place-items-center text-4xl disabled:opacity-30 sm:size-20"
    >
      <span className="emoji">{emoji}</span>
    </motion.button>
  );
}
