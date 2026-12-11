import type { LightColor, Visual } from "@/lib/types";

export type VisualSize = "sm" | "md" | "lg";

const CHAR_SIZE: Record<VisualSize, string> = { sm: "text-5xl", md: "text-6xl sm:text-7xl", lg: "text-8xl sm:text-9xl" };
const EMOJI_SIZE: Record<VisualSize, string> = { sm: "text-4xl", md: "text-5xl sm:text-6xl", lg: "text-7xl sm:text-8xl" };
const SWATCH_SIZE: Record<VisualSize, string> = { sm: "size-12", md: "size-16 sm:size-20", lg: "size-28 sm:size-32" };

/** Renders any question/choice visual. Pure and server-safe. */
export function VisualView({ visual, size = "md" }: { visual: Visual; size?: VisualSize }) {
  switch (visual.kind) {
    case "char":
      return <span className={`khmer-glyph font-bold text-slate-800 ${CHAR_SIZE[size]}`}>{visual.char}</span>;
    case "emoji":
      return (
        <span className={`emoji ${EMOJI_SIZE[size]}`} aria-hidden>
          {visual.emoji}
        </span>
      );
    case "color":
      return (
        <span
          className={`block rounded-full ring-4 ring-black/10 shadow-inner ${SWATCH_SIZE[size]}`}
          style={{ backgroundColor: visual.hex }}
        />
      );
    case "count":
      return <CountView emoji={visual.emoji} n={visual.n} size={size} />;
    case "traffic":
      return <TrafficLight lit={visual.lit} size={size} />;
  }
}

function CountView({ emoji, n, size }: { emoji: string; n: number; size: VisualSize }) {
  const text = size === "lg" ? "text-4xl sm:text-5xl" : size === "md" ? "text-2xl sm:text-3xl" : "text-xl";
  // Rows a child can count easily: 4 → 2×2, 5–6 → 3 per row, 7–8 → 4 per row, 9 → 3×3.
  const cols = n <= 3 ? n : n === 4 ? 2 : n <= 6 || n === 9 ? 3 : 4;
  return (
    <span className={`emoji grid gap-1 ${text}`} style={{ gridTemplateColumns: `repeat(${Math.max(cols, 1)}, auto)` }} aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <span key={i}>{emoji}</span>
      ))}
    </span>
  );
}

const LAMPS: { color: LightColor; on: string; off: string }[] = [
  { color: "red", on: "#ef4444", off: "#4b1d1d" },
  { color: "yellow", on: "#facc15", off: "#4a3f12" },
  { color: "green", on: "#22c55e", off: "#163a22" },
];

export function TrafficLight({ lit, size = "md" }: { lit?: LightColor; size?: VisualSize }) {
  const lamp = size === "lg" ? "size-14 sm:size-16" : size === "md" ? "size-9 sm:size-11" : "size-7";
  return (
    <span className="inline-flex flex-col items-center gap-1.5 rounded-2xl bg-slate-800 p-2 shadow-lg ring-4 ring-slate-600">
      {LAMPS.map((l) => {
        const on = l.color === lit;
        return (
          <span
            key={l.color}
            className={`block rounded-full transition-all duration-300 ${lamp}`}
            style={{
              backgroundColor: on ? l.on : l.off,
              boxShadow: on ? `0 0 18px 4px ${l.on}` : "inset 0 2px 6px rgba(0,0,0,.6)",
            }}
          />
        );
      })}
    </span>
  );
}
