import { makeLearn, makeMatch, makePick } from "@/lib/builders";
import { cycleTo, pickOne, sample } from "@/lib/random";
import type { Choice, Level, PickQuestion, Question, World } from "@/lib/types";
import {
  CONSONANTS,
  LETTER_GROUPS,
  hasPicture,
  letterChoice,
  letterSpeech,
  lookalikeIds,
  pictureChoice,
  wordSpeech,
  type Consonant,
} from "./consonants";
import { P } from "./phrases";
import {
  ANIMALS,
  COLORS,
  COUNT_EMOJI,
  LIGHT_RULES,
  NUMBERS,
  SAFETY,
  SIGNS,
  VEHICLES,
  animalSpeech,
  colorSpeech,
  lightActionSpeech,
  lightColorSpeech,
  numberSpeech,
  signSpeech,
  vehicleSpeech,
  type Animal,
  type ColorItem,
  type KhmerNumber,
  type LightRule,
} from "./topics";

/* -------------------------------------------------------------------------- */
/*                                   Letters                                  */
/* -------------------------------------------------------------------------- */

const LETTER_POOL = CONSONANTS.map(letterChoice);
const PICTURED = CONSONANTS.filter(hasPicture);
const PICTURE_POOL = PICTURED.map(pictureChoice);

/** The group's pictured letters, topped up from other letters when the group has fewer than `min`. */
function picturedFor(group: readonly Consonant[], min: number): Consonant[] {
  const own = group.filter(hasPicture);
  if (own.length >= min) return own;
  return [...own, ...sample(PICTURED.filter((c) => !own.includes(c)), min - own.length)];
}

const findLetter = (c: Consonant, size: number, hard: boolean): PickQuestion =>
  makePick({
    prompt: [P.findLetter, letterSpeech(c)],
    // Easy: match the shape. Hard: listen (the prompt bar still shows the letter in small text).
    ...(hard ? {} : { promptVisual: { kind: "char" as const, char: c.char } }),
    answer: letterChoice(c),
    pool: LETTER_POOL,
    size,
    preferIds: hard ? lookalikeIds(c) : [],
  });

const letterToPicture = (c: Consonant, size: number): PickQuestion =>
  makePick({
    prompt: [P.findPictureFor, letterSpeech(c)],
    promptVisual: { kind: "char", char: c.char },
    answer: pictureChoice(c),
    pool: PICTURE_POOL,
    size,
  });

const learnLetters = (group: readonly Consonant[]): Question =>
  makeLearn(
    [P.learnTap],
    group.map((c) => ({
      id: c.id,
      visual: { kind: "char", char: c.char },
      ...(c.emoji ? { extra: { kind: "emoji" as const, emoji: c.emoji } } : {}),
      caption: c.word ? `${c.char} — ${c.word}` : c.char,
      speak: [letterSpeech(c), ...wordSpeech(c)],
    })),
  );

const matchLetters = (letters: readonly Consonant[]): Question =>
  makeMatch(
    [P.matchPairs],
    letters.map((c) => [letterChoice(c), pictureChoice(c)]),
  );

const LETTER_WORLD_STYLE = [
  { icon: "ក", color: "#f97316", sticker: "🦁" },
  { icon: "ច", color: "#eab308", sticker: "🦒" },
  { icon: "ដ", color: "#22c55e", sticker: "🐼" },
  { icon: "ត", color: "#06b6d4", sticker: "🦊" },
  { icon: "ប", color: "#6366f1", sticker: "🐨" },
  { icon: "យ", color: "#ec4899", sticker: "🦄" },
] as const;

function letterWorld(index: number): World {
  const group = LETTER_GROUPS[index]!;
  const style = LETTER_WORLD_STYLE[index]!;
  const id = `letters-${index + 1}`;
  const range = `${group[0]!.char}–${group.at(-1)!.char}`;
  return world(id, `អក្សរ ${range}`, style.icon, style.color, style.sticker, [
    ["learn", "រៀនស្គាល់", "📖", "learn", () => [learnLetters(group)]],
    ["find", "រកអក្សរ", "🔍", "pick", () => cycleTo(group, 6).map((c) => findLetter(c, 6, false))],
    ["picture", "អក្សរ និងរូប", "🖼️", "pick", () => cycleTo(picturedFor(group, 4), 6).map((c) => letterToPicture(c, 4))],
    ["match", "គូសផ្គូផ្គង", "✏️", "match", () => [matchLetters(sample(picturedFor(group, 4), 4))]],
    ["find10", "រកក្នុង ១០ អក្សរ", "🏆", "pick", () => cycleTo(group, 8).map((c) => findLetter(c, 10, true))],
  ]);
}

const reviewWorld = (): World =>
  world("review", "រំលឹក ក–អ", "🏆", "#f59e0b", "👑", [
    ["find10-a", "រកអក្សរ ១០", "🔍", "pick", () => cycleTo(CONSONANTS, 10).map((c) => findLetter(c, 10, true))],
    ["picture", "អក្សរ និងរូប", "🖼️", "pick", () => cycleTo(PICTURED, 10).map((c) => letterToPicture(c, 6))],
    ["match", "គូសផ្គូផ្គង", "✏️", "match", () => [matchLetters(sample(PICTURED, 5))]],
    ["find10-b", "ជើងឯកអក្សរ", "👑", "pick", () => cycleTo(CONSONANTS, 12).map((c) => findLetter(c, 10, true))],
  ]);

/* -------------------------------------------------------------------------- */
/*                                   Colours                                  */
/* -------------------------------------------------------------------------- */

const colorChoice = (c: ColorItem): Choice => ({ id: c.id, visual: { kind: "color", hex: c.hex }, speak: [colorSpeech(c)] });
const colorObject = (c: ColorItem, emoji = pickOne(c.objects)): Choice => ({
  id: `${c.id}:${emoji}`,
  visual: { kind: "emoji", emoji },
  speak: [colorSpeech(c)],
});

const colorsWorld = (): World =>
  world("colors", "ពណ៌", "🎨", "#ef4444", "🌈", [
    [
      "learn",
      "រៀនពណ៌",
      "📖",
      "learn",
      () => [
        makeLearn(
          [P.learnTap],
          COLORS.map((c) => ({
            id: c.id,
            visual: { kind: "color", hex: c.hex },
            extra: { kind: "emoji", emoji: c.objects[0]! },
            caption: c.name,
            speak: [colorSpeech(c)],
          })),
        ),
      ],
    ],
    [
      "name",
      "រកពណ៌",
      "🔍",
      "pick",
      () =>
        cycleTo(COLORS, 8).map((c) =>
          makePick({ prompt: [P.whichColor, colorSpeech(c)], answer: colorChoice(c), pool: COLORS.map(colorChoice), size: 4 }),
        ),
    ],
    [
      "object",
      "របស់ និងពណ៌",
      "🍎",
      "pick",
      () =>
        cycleTo(COLORS, 8).map((c) =>
          makePick({
            prompt: [P.findThingColor, colorSpeech(c)],
            promptVisual: { kind: "color", hex: c.hex },
            answer: colorObject(c),
            pool: COLORS.filter((o) => o.id !== c.id).map((o) => colorObject(o)),
            size: 4,
          }),
        ),
    ],
    ["match", "គូសផ្គូផ្គង", "✏️", "match", () => [makeMatch([P.matchPairs], sample(COLORS, 4).map((c) => [colorChoice(c), colorObject(c)]))]],
  ]);

/* -------------------------------------------------------------------------- */
/*                                   Animals                                  */
/* -------------------------------------------------------------------------- */

const animalChoice = (a: Animal): Choice => ({ id: a.id, visual: { kind: "emoji", emoji: a.emoji }, speak: [animalSpeech(a)] });
const ANIMAL_POOL = ANIMALS.map(animalChoice);
const FED = ANIMALS.filter((a): a is Animal & { food: string } => Boolean(a.food));

const findAnimal = (a: Animal, size: number) =>
  makePick({ prompt: [P.findAnimal, animalSpeech(a)], answer: animalChoice(a), pool: ANIMAL_POOL, size });

const animalsWorld = (): World =>
  world("animals", "សត្វ", "🐾", "#84cc16", "🐘", [
    [
      "learn",
      "រៀនស្គាល់សត្វ",
      "📖",
      "learn",
      () => [
        makeLearn(
          [P.learnTap],
          ANIMALS.map((a) => ({ id: a.id, visual: { kind: "emoji", emoji: a.emoji }, caption: a.name, speak: [animalSpeech(a)] })),
        ),
      ],
    ],
    ["same", "រូបដូចគ្នា", "👯", "match", () => [makeMatch([P.matchPairs], sample(ANIMALS, 4).map((a) => [animalChoice(a), { ...animalChoice(a), id: `${a.id}-twin` }]))]],
    ["find", "រកសត្វ", "🔍", "pick", () => sample(ANIMALS, 6).map((a) => findAnimal(a, 4))],
    ["food", "សត្វ និងចំណី", "🥕", "match", () => [
      makeMatch(
        [P.animalFood],
        sample(FED, 4).map((a) => [animalChoice(a), { id: `food-${a.id}`, visual: { kind: "emoji", emoji: a.food } }]),
      ),
    ]],
    ["find-hard", "រកសត្វ ៦", "🏆", "pick", () => sample(ANIMALS, 8).map((a) => findAnimal(a, 6))],
  ]);

/* -------------------------------------------------------------------------- */
/*                               Traffic lights                               */
/* -------------------------------------------------------------------------- */

const actionChoice = (r: LightRule): Choice => ({
  id: r.lit,
  visual: { kind: "emoji", emoji: r.actionEmoji },
  label: r.action,
  speak: [lightActionSpeech(r)],
});
const lightChoice = (r: LightRule): Choice => ({ id: r.lit, visual: { kind: "traffic", lit: r.lit }, speak: [lightColorSpeech(r)] });

const lightsWorld = (): World =>
  world("lights", "ភ្លើងស្តុប", "🚦", "#dc2626", "🚥", [
    [
      "learn",
      "រៀនភ្លើងស្តុប",
      "📖",
      "learn",
      () => [
        makeLearn(
          [P.learnTap],
          LIGHT_RULES.map((r) => ({
            id: r.lit,
            visual: { kind: "traffic", lit: r.lit },
            extra: { kind: "emoji", emoji: r.actionEmoji },
            caption: `${r.colorName} — ${r.action}`,
            speak: [lightColorSpeech(r), lightActionSpeech(r)],
          })),
        ),
      ],
    ],
    [
      "what-to-do",
      "ត្រូវធ្វើអ្វី?",
      "✋",
      "pick",
      () =>
        cycleTo(LIGHT_RULES, 6).map((r) =>
          makePick({
            prompt: [P.lightIs, lightColorSpeech(r), P.whatToDo],
            promptVisual: { kind: "traffic", lit: r.lit },
            answer: actionChoice(r),
            pool: LIGHT_RULES.map(actionChoice),
            size: 3,
          }),
        ),
    ],
    [
      "which-light",
      "ភ្លើងមួយណា?",
      "🚦",
      "pick",
      () =>
        cycleTo(LIGHT_RULES, 6).map((r) =>
          makePick({
            prompt: [P.whichLightSays, lightActionSpeech(r)],
            promptVisual: { kind: "emoji", emoji: r.actionEmoji },
            answer: lightChoice(r),
            pool: LIGHT_RULES.map(lightChoice),
            size: 3,
          }),
        ),
    ],
    ["match", "គូសផ្គូផ្គង", "✏️", "match", () => [makeMatch([P.matchPairs], LIGHT_RULES.map((r) => [lightChoice(r), actionChoice(r)]))]],
  ]);

/* -------------------------------------------------------------------------- */
/*                                   Traffic                                  */
/* -------------------------------------------------------------------------- */

const vehicleChoice = (v: (typeof VEHICLES)[number]): Choice => ({ id: v.id, visual: { kind: "emoji", emoji: v.emoji }, speak: [vehicleSpeech(v)] });
const signChoice = (s: (typeof SIGNS)[number]): Choice => ({ id: s.id, visual: { kind: "emoji", emoji: s.emoji }, speak: [signSpeech(s)] });
const PLACED = VEHICLES.filter((v): v is (typeof VEHICLES)[number] & { place: string } => Boolean(v.place));

const trafficWorld = (): World =>
  world("traffic", "ចរាចរណ៍", "🚌", "#0ea5e9", "🚓", [
    [
      "learn-vehicles",
      "យានជំនិះ",
      "📖",
      "learn",
      () => [makeLearn([P.learnTap], VEHICLES.map((v) => ({ id: v.id, visual: { kind: "emoji", emoji: v.emoji }, caption: v.name, speak: [vehicleSpeech(v)] })))],
    ],
    [
      "find-vehicle",
      "រកយានជំនិះ",
      "🔍",
      "pick",
      () => sample(VEHICLES, 6).map((v) => makePick({ prompt: [P.findVehicle, vehicleSpeech(v)], answer: vehicleChoice(v), pool: VEHICLES.map(vehicleChoice), size: 4 })),
    ],
    [
      "learn-signs",
      "ផ្លាកសញ្ញា",
      "🛑",
      "learn",
      () => [makeLearn([P.learnTap], SIGNS.map((s) => ({ id: s.id, visual: { kind: "emoji", emoji: s.emoji }, caption: s.name, speak: [signSpeech(s)] })))],
    ],
    [
      "find-sign",
      "រកផ្លាកសញ្ញា",
      "⛔",
      "pick",
      () => cycleTo(SIGNS, 6).map((s) => makePick({ prompt: [P.findSign, signSpeech(s)], answer: signChoice(s), pool: SIGNS.map(signChoice), size: 4 })),
    ],
    [
      "safety",
      "សុវត្ថិភាព",
      "⛑️",
      "pick",
      () =>
        sample(SAFETY, SAFETY.length).map((q) => {
          const options: Choice[] = q.options.map((o, i) => ({
            id: `${q.id}-${i}`,
            visual: { kind: "emoji", emoji: o.emoji },
            label: o.label,
            speak: [{ text: o.label, audio: `traffic/safety-${q.id}-${i}` }],
          }));
          const answer = options[q.options.findIndex((o) => o.correct)]!;
          return makePick({
            prompt: [{ text: q.question, audio: `traffic/safety-${q.id}` }],
            promptVisual: { kind: "emoji", emoji: q.promptEmoji },
            answer,
            pool: options,
            size: options.length,
          });
        }),
    ],
    [
      "match",
      "យាន និងកន្លែង",
      "✏️",
      "match",
      () => [makeMatch([P.vehiclePlace], sample(PLACED, 4).map((v) => [vehicleChoice(v), { id: `place-${v.id}`, visual: { kind: "emoji", emoji: v.place } }]))],
    ],
  ]);

/* -------------------------------------------------------------------------- */
/*                               Khmer numerals                               */
/* -------------------------------------------------------------------------- */

const digitChoice = (k: KhmerNumber): Choice => ({ id: `n${k.n}`, visual: { kind: "char", char: k.digit }, speak: [numberSpeech(k)] });
const DIGIT_POOL = NUMBERS.map(digitChoice);
const COUNTABLE = NUMBERS.filter((k) => k.n >= 1);

const countQuestion = (k: KhmerNumber, size: number): PickQuestion =>
  makePick({
    prompt: [P.howMany],
    promptVisual: { kind: "count", emoji: pickOne(COUNT_EMOJI), n: k.n },
    answer: digitChoice(k),
    pool: COUNTABLE.map(digitChoice),
    size,
    // Neighbouring numbers make the harder level about counting carefully.
    preferIds: size > 4 ? [`n${k.n - 1}`, `n${k.n + 1}`] : [],
  });

const numbersWorld = (): World =>
  world("numbers", "លេខខ្មែរ", "១", "#8b5cf6", "🧮", [
    [
      "learn",
      "រៀនលេខ ០–៩",
      "📖",
      "learn",
      () => [
        makeLearn(
          [P.learnTap],
          NUMBERS.map((k) => ({
            id: `n${k.n}`,
            visual: { kind: "char", char: k.digit },
            ...(k.n > 0 ? { extra: { kind: "count" as const, emoji: "🍎", n: k.n } } : {}),
            caption: `${k.digit} — ${k.name}`,
            speak: [numberSpeech(k)],
          })),
        ),
      ],
    ],
    ["find", "រកលេខ", "🔍", "pick", () => cycleTo(NUMBERS, 8).map((k) => makePick({ prompt: [P.findNumber, numberSpeech(k)], answer: digitChoice(k), pool: DIGIT_POOL, size: 4 }))],
    ["count", "រាប់", "🍎", "pick", () => cycleTo(COUNTABLE.filter((k) => k.n <= 5), 6).map((k) => countQuestion(k, 3))],
    [
      "match",
      "គូសផ្គូផ្គង",
      "✏️",
      "match",
      () => {
        const emoji = pickOne(COUNT_EMOJI);
        return [makeMatch([P.matchPairs], sample(COUNTABLE.filter((k) => k.n <= 6), 4).map((k) => [digitChoice(k), { id: `count-${k.n}`, visual: { kind: "count", emoji, n: k.n } }]))];
      },
    ],
    ["count-hard", "រាប់ ១–៩", "🏆", "pick", () => cycleTo(COUNTABLE, 8).map((k) => countQuestion(k, 5))],
  ]);

/* -------------------------------------------------------------------------- */
/*                                  Registry                                  */
/* -------------------------------------------------------------------------- */

type LevelSpec = [slug: string, title: string, icon: string, kind: Level["kind"], build: () => Question[]];

function world(id: string, title: string, icon: string, color: string, sticker: string, specs: LevelSpec[]): World {
  return {
    id,
    title,
    icon,
    color,
    sticker,
    levels: specs.map(([slug, levelTitle, levelIcon, kind, build]) => ({
      id: `${id}-${slug}`,
      worldId: id,
      title: levelTitle,
      icon: levelIcon,
      kind,
      build,
    })),
  };
}

export const WORLDS: readonly World[] = [
  ...LETTER_GROUPS.map((_, i) => letterWorld(i)),
  reviewWorld(),
  colorsWorld(),
  animalsWorld(),
  lightsWorld(),
  trafficWorld(),
  numbersWorld(),
];

export const LEVELS: readonly Level[] = WORLDS.flatMap((w) => w.levels);

const LEVEL_BY_ID = new Map(LEVELS.map((l) => [l.id, l]));
const WORLD_BY_ID = new Map(WORLDS.map((w) => [w.id, w]));

export const getLevel = (id: string) => LEVEL_BY_ID.get(id);
export const getWorld = (id: string) => WORLD_BY_ID.get(id);

/** The level after this one: next in the same world, else the first level of the next world. */
export function nextLevel(level: Level): Level | undefined {
  const i = LEVELS.indexOf(level);
  return i >= 0 ? LEVELS[i + 1] : undefined;
}

/** A world's first level is always open; every other level needs ≥ 1 star on the one before it. */
export function isUnlocked(level: Level, stars: Readonly<Record<string, number>>): boolean {
  const w = getWorld(level.worldId);
  if (!w) return false;
  const i = w.levels.indexOf(level);
  return i <= 0 || (stars[w.levels[i - 1]!.id] ?? 0) > 0;
}

export const isWorldComplete = (w: World, stars: Readonly<Record<string, number>>) =>
  w.levels.every((l) => (stars[l.id] ?? 0) > 0);
