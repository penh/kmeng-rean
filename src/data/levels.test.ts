import { describe, expect, it } from "vitest";
import { CONSONANTS, LETTER_GROUPS } from "./consonants";
import { LEVELS, WORLDS, isUnlocked, nextLevel } from "./levels";
import { starsFor } from "@/lib/builders";

const RUNS = 30; // levels are random; build each many times

describe("content", () => {
  it("has all 33 consonants ក→អ, unique, split into groups", () => {
    expect(CONSONANTS).toHaveLength(33);
    expect(CONSONANTS[0]!.char).toBe("ក");
    expect(CONSONANTS.at(-1)!.char).toBe("អ");
    expect(new Set(CONSONANTS.map((c) => c.id)).size).toBe(33);
    expect(LETTER_GROUPS.flat()).toHaveLength(33);
  });

  it("has unique level and world ids", () => {
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(LEVELS.length);
    expect(new Set(WORLDS.map((w) => w.id)).size).toBe(WORLDS.length);
  });
});

describe.each(LEVELS.map((l) => [l.id, l] as const))("level %s", (_id, level) => {
  it("builds valid questions every time", () => {
    for (let run = 0; run < RUNS; run++) {
      const questions = level.build();
      expect(questions.length).toBeGreaterThan(0);
      for (const q of questions) {
        expect(q.type).toBe(level.kind);
        expect(q.prompt.length).toBeGreaterThan(0);
        if (q.type === "pick") {
          const ids = q.choices.map((c) => c.id);
          expect(new Set(ids).size, "choices are unique").toBe(ids.length);
          expect(ids.filter((id) => id === q.answerId), "answer appears exactly once").toHaveLength(1);
          expect(q.choices.length).toBeGreaterThanOrEqual(2);
          const visuals = q.choices.map((c) => JSON.stringify(c.visual));
          expect(new Set(visuals).size, "no two tiles look the same").toBe(visuals.length);
        } else if (q.type === "match") {
          expect(q.pairs.length).toBeGreaterThanOrEqual(2);
          const rights = q.pairs.map((p) => JSON.stringify(p.right.visual));
          expect(new Set(rights).size, "right-hand items are distinguishable").toBe(rights.length);
        } else {
          expect(q.cards.length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe("progression", () => {
  it("opens the first level of every world and locks the rest until starred", () => {
    for (const w of WORLDS) {
      expect(isUnlocked(w.levels[0]!, {})).toBe(true);
      if (w.levels[1]) {
        expect(isUnlocked(w.levels[1], {})).toBe(false);
        expect(isUnlocked(w.levels[1], { [w.levels[0]!.id]: 1 })).toBe(true);
      }
    }
  });

  it("chains levels across worlds", () => {
    const lastOfFirst = WORLDS[0]!.levels.at(-1)!;
    expect(nextLevel(lastOfFirst)?.id).toBe(WORLDS[1]!.levels[0]!.id);
    expect(nextLevel(LEVELS.at(-1)!)).toBeUndefined();
  });

  it("scores stars from mistakes", () => {
    expect(starsFor("pick", 8, 0)).toBe(3);
    expect(starsFor("pick", 8, 2)).toBe(2);
    expect(starsFor("pick", 8, 5)).toBe(1);
    expect(starsFor("learn", 1, 9)).toBe(3);
  });
});
