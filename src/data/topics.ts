import type { LightColor, Speech } from "@/lib/types";

/* ---------------------------------- Colours --------------------------------- */

export type ColorItem = { id: string; name: string; hex: string; objects: readonly string[] };

export const COLORS: readonly ColorItem[] = [
  { id: "red", name: "ក្រហម", hex: "#ef4444", objects: ["🍎", "🍓", "🌹"] },
  { id: "blue", name: "ខៀវ", hex: "#3b82f6", objects: ["🐳", "🫐", "💙"] },
  { id: "yellow", name: "លឿង", hex: "#facc15", objects: ["🍌", "🌻", "🐤"] },
  { id: "green", name: "បៃតង", hex: "#22c55e", objects: ["🥦", "🍀", "🐸"] },
  { id: "orange", name: "ទឹកក្រូច", hex: "#f97316", objects: ["🍊", "🥕", "🎃"] },
  { id: "purple", name: "ស្វាយ", hex: "#a855f7", objects: ["🍇", "🍆", "💜"] },
  { id: "pink", name: "ផ្កាឈូក", hex: "#f472b6", objects: ["🌸", "🐷", "🩷"] },
  { id: "brown", name: "ត្នោត", hex: "#92400e", objects: ["🐻", "🪵", "🥔"] },
  { id: "white", name: "ស", hex: "#ffffff", objects: ["☁️", "🥚", "🐑"] },
  { id: "black", name: "ខ្មៅ", hex: "#1f2937", objects: ["🎱", "🖤", "🕷️"] },
];

export const colorSpeech = (c: ColorItem): Speech => ({ text: c.name, audio: `colors/${c.id}` });

/* ---------------------------------- Animals --------------------------------- */

export type Animal = { id: string; name: string; emoji: string; food?: string };

export const ANIMALS: readonly Animal[] = [
  { id: "dog", name: "ឆ្កែ", emoji: "🐶", food: "🦴" },
  { id: "cat", name: "ឆ្មា", emoji: "🐱", food: "🐟" },
  { id: "cow", name: "គោ", emoji: "🐄", food: "🌾" },
  { id: "buffalo", name: "ក្របី", emoji: "🐃" },
  { id: "pig", name: "ជ្រូក", emoji: "🐷" },
  { id: "chicken", name: "មាន់", emoji: "🐔", food: "🌽" },
  { id: "duck", name: "ទា", emoji: "🦆" },
  { id: "elephant", name: "ដំរី", emoji: "🐘" },
  { id: "tiger", name: "ខ្លា", emoji: "🐯", food: "🍖" },
  { id: "monkey", name: "ស្វា", emoji: "🐒", food: "🍌" },
  { id: "rabbit", name: "ទន្សាយ", emoji: "🐰", food: "🥕" },
  { id: "fish", name: "ត្រី", emoji: "🐟" },
  { id: "horse", name: "សេះ", emoji: "🐎" },
  { id: "snake", name: "ពស់", emoji: "🐍" },
  { id: "frog", name: "កង្កែប", emoji: "🐸" },
  { id: "bee", name: "ឃ្មុំ", emoji: "🐝", food: "🌸" },
  { id: "turtle", name: "អណ្តើក", emoji: "🐢" },
  { id: "crab", name: "ក្តាម", emoji: "🦀" },
];

export const animalSpeech = (a: Animal): Speech => ({ text: a.name, audio: `animals/${a.id}` });

/* ------------------------------ Traffic lights ------------------------------ */

export type LightRule = { lit: LightColor; colorName: string; action: string; actionEmoji: string };

export const LIGHT_RULES: readonly LightRule[] = [
  { lit: "red", colorName: "ក្រហម", action: "ឈប់", actionEmoji: "✋" },
  { lit: "yellow", colorName: "លឿង", action: "យឺតៗ ប្រុងប្រយ័ត្ន", actionEmoji: "🐢" },
  { lit: "green", colorName: "បៃតង", action: "ទៅបាន", actionEmoji: "🚶" },
];

export const lightColorSpeech = (r: LightRule): Speech => ({ text: r.colorName, audio: `colors/${r.lit}` });
export const lightActionSpeech = (r: LightRule): Speech => ({ text: r.action, audio: `traffic/action-${r.lit}` });

/* --------------------------------- Traffic ---------------------------------- */

export type Vehicle = { id: string; name: string; emoji: string; place?: string };

export const VEHICLES: readonly Vehicle[] = [
  { id: "car", name: "រថយន្ត", emoji: "🚗" },
  { id: "moto", name: "ម៉ូតូ", emoji: "🏍️" },
  { id: "bike", name: "កង់", emoji: "🚲" },
  { id: "bus", name: "ឡានក្រុង", emoji: "🚌", place: "🏫" },
  { id: "tuktuk", name: "រ៉ឺម៉ក", emoji: "🛺" },
  { id: "ambulance", name: "ឡានពេទ្យ", emoji: "🚑", place: "🏥" },
  { id: "firetruck", name: "ឡានពន្លត់អគ្គិភ័យ", emoji: "🚒", place: "🔥" },
  { id: "police", name: "ឡានប៉ូលិស", emoji: "🚓", place: "👮" },
  { id: "truck", name: "ឡានដឹកទំនិញ", emoji: "🚚", place: "📦" },
  { id: "plane", name: "យន្តហោះ", emoji: "✈️", place: "☁️" },
  { id: "boat", name: "ទូក", emoji: "🚤", place: "🌊" },
  { id: "train", name: "រថភ្លើង", emoji: "🚂", place: "🛤️" },
];

export const vehicleSpeech = (v: Vehicle): Speech => ({ text: v.name, audio: `traffic/${v.id}` });

export type Sign = { id: string; name: string; emoji: string };

export const SIGNS: readonly Sign[] = [
  { id: "stop", name: "ឈប់", emoji: "🛑" },
  { id: "no-entry", name: "ហាមចូល", emoji: "⛔" },
  { id: "children", name: "កុមារឆ្លងផ្លូវ", emoji: "🚸" },
  { id: "parking", name: "ចំណតរថយន្ត", emoji: "🅿️" },
  { id: "caution", name: "ប្រុងប្រយ័ត្ន", emoji: "⚠️" },
  { id: "no-bikes", name: "ហាមកង់", emoji: "🚳" },
];

export const signSpeech = (s: Sign): Speech => ({ text: s.name, audio: `traffic/sign-${s.id}` });

/** Road-safety questions with one right answer. */
export const SAFETY: readonly {
  id: string;
  question: string;
  promptEmoji: string;
  options: readonly { emoji: string; label: string; correct?: boolean }[];
}[] = [
  {
    id: "helmet",
    question: "ពេលជិះម៉ូតូ ត្រូវពាក់អ្វី?",
    promptEmoji: "🏍️",
    options: [
      { emoji: "⛑️", label: "មួកសុវត្ថិភាព", correct: true },
      { emoji: "👒", label: "មួកចំបើង" },
      { emoji: "🕶️", label: "វ៉ែនតា" },
    ],
  },
  {
    id: "crossing",
    question: "ត្រូវឆ្លងផ្លូវនៅកន្លែងណា?",
    promptEmoji: "🚶",
    options: [
      { emoji: "🚸", label: "កន្លែងឆ្លងផ្លូវ", correct: true },
      { emoji: "🛣️", label: "កណ្តាលផ្លូវធំ" },
      { emoji: "🚗", label: "ចន្លោះឡាន" },
    ],
  },
  {
    id: "hold-hand",
    question: "ពេលឆ្លងផ្លូវ ត្រូវកាន់ដៃអ្នកណា?",
    promptEmoji: "🛣️",
    options: [
      { emoji: "🧑", label: "ឪពុកម្តាយ", correct: true },
      { emoji: "🐶", label: "ឆ្កែ" },
      { emoji: "🎈", label: "ប៉េងប៉ោង" },
    ],
  },
  {
    id: "play",
    question: "តើលេងបាល់នៅកន្លែងណាទើបមានសុវត្ថិភាព?",
    promptEmoji: "⚽",
    options: [
      { emoji: "🏡", label: "ក្នុងទីធ្លាផ្ទះ", correct: true },
      { emoji: "🛣️", label: "លើផ្លូវ" },
      { emoji: "🚦", label: "ក្បែរភ្លើងស្តុប" },
    ],
  },
];

/* ------------------------------ Khmer numerals ------------------------------ */

export type KhmerNumber = { n: number; digit: string; name: string };

export const NUMBERS: readonly KhmerNumber[] = [
  { n: 0, digit: "០", name: "សូន្យ" },
  { n: 1, digit: "១", name: "មួយ" },
  { n: 2, digit: "២", name: "ពីរ" },
  { n: 3, digit: "៣", name: "បី" },
  { n: 4, digit: "៤", name: "បួន" },
  { n: 5, digit: "៥", name: "ប្រាំ" },
  { n: 6, digit: "៦", name: "ប្រាំមួយ" },
  { n: 7, digit: "៧", name: "ប្រាំពីរ" },
  { n: 8, digit: "៨", name: "ប្រាំបី" },
  { n: 9, digit: "៩", name: "ប្រាំបួន" },
];

export const numberSpeech = (k: KhmerNumber): Speech => ({ text: k.name, audio: `numbers/${k.n}` });

export const COUNT_EMOJI = ["🍎", "⭐", "🐟", "🎈", "🌸", "🐥", "🍌", "⚽"] as const;
