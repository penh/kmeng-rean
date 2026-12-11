// Collects every clip the app can speak (key → Khmer text) into scripts/speech.json.
// It builds every level many times, so any clip a random question can use is included.
// Run: npx tsx scripts/export-speech.ts
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { LEVELS } from "../src/data/levels";
import { P, PRAISE } from "../src/data/phrases";
import type { Choice, Question, Speech } from "../src/lib/types";

const RUNS = 60;
const clips = new Map<string, string>();
const conflicts: string[] = [];

function add(s: Speech | undefined) {
  if (!s?.audio) return;
  const prev = clips.get(s.audio);
  if (prev !== undefined && prev !== s.text) conflicts.push(`${s.audio}: "${prev}" vs "${s.text}"`);
  clips.set(s.audio, s.text);
}
const addChoice = (c: Choice) => c.speak?.forEach(add);

function addQuestion(q: Question) {
  q.prompt.forEach(add);
  if (q.type === "pick") q.choices.forEach(addChoice);
  else if (q.type === "match") q.pairs.forEach((p) => (addChoice(p.left), addChoice(p.right)));
  else q.cards.forEach((c) => c.speak.forEach(add));
}

Object.values(P).forEach(add);
PRAISE.forEach(add);
for (const level of LEVELS) for (let i = 0; i < RUNS; i++) level.build().forEach(addQuestion);

if (conflicts.length) {
  console.error("Same audio key used for different text:\n" + [...new Set(conflicts)].join("\n"));
  process.exit(1);
}

const out = path.resolve(import.meta.dirname, "speech.json");
const sorted = Object.fromEntries([...clips].sort(([a], [b]) => a.localeCompare(b)));
await writeFile(out, JSON.stringify(sorted, null, 2) + "\n");
console.log(`${clips.size} clips → scripts/speech.json`);
