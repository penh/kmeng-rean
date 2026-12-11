import type { Choice, Speech } from "@/lib/types";

export type Consonant = {
  /** Stable id, also the audio file name: public/audio/letters/<id>.mp3 and words/<id>.mp3 */
  id: string;
  char: string;
  /** Example word starting with this letter (pictured). Unset where no clear picture word exists yet. */
  word?: string;
  emoji?: string;
};

// The 33 Khmer consonants, ក → អ.
// TODO(teacher review): check the example words match the alphabet chart your school uses,
// and add pictures for ឋ ឌ ឍ ណ once suitable words and illustrations are chosen.
export const CONSONANTS: readonly Consonant[] = [
  { id: "ka", char: "ក", word: "កង្កែប", emoji: "🐸" },
  { id: "kha", char: "ខ", word: "ខ្លា", emoji: "🐯" },
  { id: "ko", char: "គ", word: "គោ", emoji: "🐄" },
  { id: "kho", char: "ឃ", word: "ឃ្មុំ", emoji: "🐝" },
  { id: "ngo", char: "ង", word: "ងាវ", emoji: "🐚" },
  { id: "cha", char: "ច", word: "ចាប", emoji: "🐦" },
  { id: "chha", char: "ឆ", word: "ឆ្មា", emoji: "🐱" },
  { id: "cho", char: "ជ", word: "ជ្រូក", emoji: "🐷" },
  { id: "chho", char: "ឈ", word: "ឈើ", emoji: "🪵" },
  { id: "nho", char: "ញ", word: "ញញឹម", emoji: "😊" },
  { id: "da", char: "ដ", word: "ដំរី", emoji: "🐘" },
  { id: "ttha", char: "ឋ" },
  { id: "ddo", char: "ឌ" },
  { id: "ddho", char: "ឍ" },
  { id: "nna", char: "ណ" },
  { id: "ta", char: "ត", word: "ត្រី", emoji: "🐟" },
  { id: "tha", char: "ថ", word: "ថូ", emoji: "🏺" },
  { id: "to", char: "ទ", word: "ទា", emoji: "🦆" },
  { id: "tho", char: "ធ", word: "ធុង", emoji: "🪣" },
  { id: "no", char: "ន", word: "នាឡិកា", emoji: "⏰" },
  { id: "ba", char: "ប", word: "បាល់", emoji: "⚽" },
  { id: "pha", char: "ផ", word: "ផ្កា", emoji: "🌸" },
  { id: "po", char: "ព", word: "ពស់", emoji: "🐍" },
  { id: "pho", char: "ភ", word: "ភ្នំ", emoji: "⛰️" },
  { id: "mo", char: "ម", word: "មាន់", emoji: "🐔" },
  { id: "yo", char: "យ", word: "យន្តហោះ", emoji: "✈️" },
  { id: "ro", char: "រ", word: "រថយន្ត", emoji: "🚗" },
  { id: "lo", char: "ល", word: "លា", emoji: "🫏" },
  { id: "vo", char: "វ", word: "វិទ្យុ", emoji: "📻" },
  { id: "sa", char: "ស", word: "សេះ", emoji: "🐎" },
  { id: "ha", char: "ហ", word: "ហាង", emoji: "🏪" },
  { id: "la", char: "ឡ", word: "ឡាន", emoji: "🚙" },
  { id: "qa", char: "អ", word: "អណ្តើក", emoji: "🐢" },
];

/** Letters that look alike; used as distractors in the hard "find among 10" levels. */
export const LOOKALIKES: Readonly<Record<string, readonly string[]>> = {
  ក: ["គ", "ត"],
  ខ: ["ឃ", "ឆ", "ឈ"],
  គ: ["ក", "ត"],
  ឃ: ["ខ", "ឈ"],
  ង: ["ដ", "ឌ"],
  ច: ["ជ", "ថ"],
  ឆ: ["ខ", "ឈ"],
  ជ: ["ច", "ឈ"],
  ឈ: ["ឃ", "ឆ", "ជ"],
  ដ: ["ឌ", "ង"],
  ឋ: ["ប", "ឍ", "ថ"],
  ឌ: ["ដ", "ង"],
  ឍ: ["ឋ", "ធ"],
  ត: ["ក", "គ"],
  ថ: ["ឋ", "ច"],
  ទ: ["ធ", "ឡ"],
  ធ: ["ទ", "ឍ"],
  ប: ["ឋ"],
  ផ: ["ព", "ថ"],
  ព: ["ភ", "ផ"],
  ភ: ["ព", "ផ"],
  ឡ: ["ទ"],
};

/** Groups of 5 (the last has 8), used as the letter worlds. */
export const LETTER_GROUPS: readonly (readonly Consonant[])[] = [
  CONSONANTS.slice(0, 5),
  CONSONANTS.slice(5, 10),
  CONSONANTS.slice(10, 15),
  CONSONANTS.slice(15, 20),
  CONSONANTS.slice(20, 25),
  CONSONANTS.slice(25),
];

export const hasPicture = (c: Consonant): c is Consonant & { word: string; emoji: string } =>
  Boolean(c.word && c.emoji);

export const letterSpeech = (c: Consonant): Speech => ({ text: c.char, audio: `letters/${c.id}` });
export const wordSpeech = (c: Consonant): Speech[] => (c.word ? [{ text: c.word, audio: `words/${c.id}` }] : []);

export const letterChoice = (c: Consonant): Choice => ({
  id: c.id,
  visual: { kind: "char", char: c.char },
  speak: [letterSpeech(c)],
});

export const pictureChoice = (c: Consonant): Choice => ({
  id: c.id,
  visual: { kind: "emoji", emoji: c.emoji ?? "❓" },
  speak: wordSpeech(c),
});

export const lookalikeIds = (c: Consonant): string[] =>
  (LOOKALIKES[c.char] ?? [])
    .map((ch) => CONSONANTS.find((x) => x.char === ch)?.id)
    .filter((id): id is string => Boolean(id) && id !== c.id);
