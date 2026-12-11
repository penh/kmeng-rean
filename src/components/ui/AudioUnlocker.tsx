"use client";

import { useEffect } from "react";
import { unlockAudio } from "@/lib/sfx";
import { useHydrated } from "@/store/progress";

/** Loads saved settings and unlocks Web Audio on the first touch (required by iOS/Safari). */
export function AudioUnlocker() {
  useHydrated();
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);
  return null;
}
