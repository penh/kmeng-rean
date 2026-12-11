import type { Choice, LearnCard, LearnQuestion, MatchQuestion, PickQuestion, Speech, Visual } from "./types";
import { shuffle } from "./random";

type PickOptions = {
  prompt: Speech[];
  promptVisual?: Visual;
  answer: Choice;
  /** Candidate choices; the answer may or may not be in it. */
  pool: readonly Choice[];
  /** Total number of tiles shown, including the answer. */
  size: number;
  /** Distractor ids to use first (e.g. look-alike letters). */
  preferIds?: readonly string[];
};

export function makePick({ prompt, promptVisual, answer, pool, size, preferIds = [] }: PickOptions): PickQuestion {
  const others = pool.filter((c) => c.id !== answer.id);
  const preferred = shuffle(others.filter((c) => preferIds.includes(c.id)));
  const rest = shuffle(others.filter((c) => !preferIds.includes(c.id)));
  const distractors = [...preferred, ...rest].slice(0, Math.max(0, size - 1));
  return {
    type: "pick",
    prompt,
    ...(promptVisual ? { promptVisual } : {}),
    answerId: answer.id,
    choices: shuffle([answer, ...distractors]),
  };
}

export function makeMatch(prompt: Speech[], pairs: readonly [Choice, Choice][]): MatchQuestion {
  return {
    type: "match",
    prompt,
    pairs: pairs.map(([left, right], i) => ({ id: `pair-${i}`, left, right })),
  };
}

export function makeLearn(prompt: Speech[], cards: LearnCard[]): LearnQuestion {
  return { type: "learn", prompt, cards };
}

/** Number of stars earned: 3 for no mistakes, 2 for a few, otherwise 1. Finishing always earns ≥ 1. */
export function starsFor(kind: "pick" | "match" | "learn", tasks: number, mistakes: number): 1 | 2 | 3 {
  if (kind === "learn" || mistakes === 0) return 3;
  return mistakes <= Math.max(1, Math.ceil(tasks / 4)) ? 2 : 1;
}
