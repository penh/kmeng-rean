/** One spoken clip: `text` is shown and used for TTS; `audio` is a key into public/audio (without extension). */
export type Speech = { text: string; audio?: string };

export type LightColor = "red" | "yellow" | "green";

/** Everything the games can draw. Keeps question data independent of UI. */
export type Visual =
  | { kind: "char"; char: string }
  | { kind: "emoji"; emoji: string }
  | { kind: "color"; hex: string }
  | { kind: "count"; emoji: string; n: number }
  | { kind: "traffic"; lit: LightColor };

export type Choice = {
  id: string;
  visual: Visual;
  /** Optional caption under the tile. Leave unset when it would give the answer away. */
  label?: string;
  /** Spoken when the child picks this choice correctly. */
  speak?: Speech[];
};

export type PickQuestion = {
  type: "pick";
  prompt: Speech[];
  promptVisual?: Visual;
  choices: Choice[];
  answerId: string;
};

export type MatchPair = { id: string; left: Choice; right: Choice };
export type MatchQuestion = { type: "match"; prompt: Speech[]; pairs: MatchPair[] };

export type LearnCard = { id: string; visual: Visual; extra?: Visual; caption: string; speak: Speech[] };
export type LearnQuestion = { type: "learn"; prompt: Speech[]; cards: LearnCard[] };

export type Question = PickQuestion | MatchQuestion | LearnQuestion;
export type LevelKind = Question["type"];

export type Level = {
  id: string;
  worldId: string;
  title: string;
  icon: string;
  kind: LevelKind;
  /** Builds a fresh, randomised set of questions each time the level is played. */
  build: () => Question[];
};

export type World = {
  id: string;
  title: string;
  icon: string;
  /** Accent colour for the map card. */
  color: string;
  /** Sticker awarded when every level has at least one star. */
  sticker: string;
  levels: Level[];
};
