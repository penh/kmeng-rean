"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getLevel, getWorld, isWorldComplete } from "@/data/levels";

export type Settings = {
  voice: boolean;
  sfx: boolean;
  /** Speech speed multiplier, 0.7–1.2. */
  rate: number;
};

type ProgressState = {
  /** Best stars per level id (1–3). */
  stars: Record<string, number>;
  /** World ids whose sticker has been earned. */
  stickers: string[];
  settings: Settings;
  recordResult: (levelId: string, stars: number) => { newStickerWorldId: string | null; best: number };
  updateSettings: (patch: Partial<Settings>) => void;
  resetProgress: () => void;
};

const DEFAULT_SETTINGS: Settings = { voice: true, sfx: true, rate: 1 };

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      stars: {},
      stickers: [],
      settings: DEFAULT_SETTINGS,

      recordResult(levelId, earned) {
        const { stars, stickers } = get();
        const best = Math.max(stars[levelId] ?? 0, earned);
        const nextStars = { ...stars, [levelId]: best };

        const worldId = getLevel(levelId)?.worldId;
        const world = worldId ? getWorld(worldId) : undefined;
        const newStickerWorldId =
          world && !stickers.includes(world.id) && isWorldComplete(world, nextStars) ? world.id : null;

        set({
          stars: nextStars,
          stickers: newStickerWorldId ? [...stickers, newStickerWorldId] : stickers,
        });
        return { newStickerWorldId, best };
      },

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      resetProgress: () => set({ stars: {}, stickers: [] }),
    }),
    {
      name: "khmer-learn-progress",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ stars, stickers, settings }) => ({ stars, stickers, settings }),
      // Pages are pre-rendered without localStorage; rehydrate after mount to avoid hydration mismatches.
      skipHydration: true,
    },
  ),
);

/** True once saved progress has been loaded from localStorage. Render progress-dependent UI only after this. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsub = useProgress.persist.onFinishHydration(() => setHydrated(true));
    if (useProgress.persist.hasHydrated()) setHydrated(true);
    else void useProgress.persist.rehydrate();
    return unsub;
  }, []);
  return hydrated;
}
