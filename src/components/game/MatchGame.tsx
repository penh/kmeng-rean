"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { PRAISE } from "@/data/phrases";
import { say, sayFor, stopSpeech } from "@/lib/audio";
import { pickOne, shuffle } from "@/lib/random";
import { sfx } from "@/lib/sfx";
import type { MatchPair, MatchQuestion } from "@/lib/types";
import { PromptBar } from "@/components/ui/bits";
import { VisualView } from "./VisualView";

type Side = "L" | "R";
type Props = { question: MatchQuestion; onSolved: () => void; onMistake: () => void };
type Line = { id: string; x1: number; y1: number; x2: number; y2: number; color: string };

const LINE_COLORS = ["#f97316", "#3b82f6", "#22c55e", "#a855f7", "#ec4899", "#eab308"];

/**
 * "គូសផ្គូផ្គង": tap an item on one side, then its partner on the other side; a line is drawn between them.
 * Tap-tap works better than dragging for small hands, and works with keyboard too.
 */
export function MatchGame({ question, onSolved, onMistake }: Props) {
  const [rightOrder] = useState(() => shuffle(question.pairs));
  const [selected, setSelected] = useState<{ side: Side; id: string } | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [wrongFlash, setWrongFlash] = useState<string[]>([]);

  const boardRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLElement>());
  const setNode = (key: string) => (el: HTMLElement | null) => {
    if (el) nodes.current.set(key, el);
    else nodes.current.delete(key);
  };

  useEffect(() => {
    void say(question.prompt);
    return () => stopSpeech();
  }, [question]);

  const measure = useCallback(() => {
    const board = boardRef.current?.getBoundingClientRect();
    if (!board) return;
    setLines(
      matched.flatMap((id) => {
        const a = nodes.current.get(`L:${id}`)?.getBoundingClientRect();
        const b = nodes.current.get(`R:${id}`)?.getBoundingClientRect();
        if (!a || !b) return [];
        const colorIndex = question.pairs.findIndex((p) => p.id === id);
        return [
          {
            id,
            x1: a.right - board.left,
            y1: a.top + a.height / 2 - board.top,
            x2: b.left - board.left,
            y2: b.top + b.height / 2 - board.top,
            color: LINE_COLORS[colorIndex % LINE_COLORS.length]!,
          },
        ];
      }),
    );
  }, [matched, question.pairs]);

  useLayoutEffect(() => {
    measure();
    const board = boardRef.current;
    if (!board) return;
    const ro = new ResizeObserver(measure);
    ro.observe(board);
    return () => ro.disconnect();
  }, [measure]);

  async function tap(side: Side, pair: MatchPair) {
    if (matched.includes(pair.id)) return;
    const item = side === "L" ? pair.left : pair.right;
    if (item.speak) void say(item.speak);
    else sfx.tap();

    if (!selected || selected.side === side) {
      setSelected({ side, id: pair.id });
      return;
    }

    if (selected.id === pair.id) {
      const next = [...matched, pair.id];
      setMatched(next);
      setSelected(null);
      sfx.correct();
      if (next.length === question.pairs.length) {
        await sayFor([pickOne(PRAISE)], 1200);
        onSolved();
      }
      return;
    }

    sfx.wrong();
    onMistake();
    const flash = [`${selected.side}:${selected.id}`, `${side}:${pair.id}`];
    setWrongFlash(flash);
    setSelected(null);
    setTimeout(() => setWrongFlash([]), 500);
  }

  const renderItem = (side: Side, pair: MatchPair, i: number) => {
    const key = `${side}:${pair.id}`;
    const item = side === "L" ? pair.left : pair.right;
    const isMatched = matched.includes(pair.id);
    const isSelected = selected?.side === side && selected.id === pair.id;
    const isWrong = wrongFlash.includes(key);
    return (
      <motion.button
        key={key}
        ref={setNode(key)}
        type="button"
        onClick={() => void tap(side, pair)}
        initial={{ opacity: 0, x: side === "L" ? -30 : 30 }}
        animate={{
          opacity: 1,
          x: isWrong ? [0, -10, 10, -6, 6, 0] : 0,
          scale: isSelected ? 1.08 : 1,
        }}
        transition={{ delay: isWrong ? 0 : i * 0.05 }}
        whileTap={{ scale: 0.94 }}
        aria-pressed={isSelected}
        aria-label={item.label ?? item.speak?.map((s) => s.text).join(" ") ?? item.id}
        className={`card relative z-10 grid aspect-square w-full max-w-32 place-items-center p-2 transition-shadow ${
          isSelected ? "ring-8 ring-amber-400" : ""
        } ${isMatched ? "ring-4 ring-green-400 opacity-80" : ""}`}
      >
        <VisualView visual={item.visual} size="md" />
      </motion.button>
    );
  };

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <PromptBar prompt={question.prompt} />
      <div ref={boardRef} className="relative flex w-full max-w-xl justify-between gap-4">
        <svg className="pointer-events-none absolute inset-0 size-full overflow-visible" aria-hidden>
          {lines.map((l) => (
            <motion.line
              key={l.id}
              x1={l.x1}
              y1={l.y1}
              x2={l.x2}
              y2={l.y2}
              stroke={l.color}
              strokeWidth={10}
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.35 }}
            />
          ))}
        </svg>
        <div className="flex w-[34%] flex-col items-center gap-3">{question.pairs.map((p, i) => renderItem("L", p, i))}</div>
        <div className="flex w-[34%] flex-col items-center gap-3">{rightOrder.map((p, i) => renderItem("R", p, i))}</div>
      </div>
    </div>
  );
}
