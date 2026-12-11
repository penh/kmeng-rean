#!/usr/bin/env python3
"""Generate Khmer voice clips with Microsoft Edge's online neural TTS (edge-tts).

Reads scripts/speech.json (key -> text, made by export-speech.ts) and writes
public/audio/<key>.mp3. Existing files are skipped, so a real recording you
drop in is never overwritten. Use --force to regenerate the generated ones.

Setup:  python3 -m venv .venv && .venv/bin/pip install edge-tts
Run:    npm run audio:generate        (or: .venv/bin/python scripts/gen-audio.py --voice km-KH-PisethNeural)

Note: edge-tts uses the free endpoint behind Edge's "Read aloud", not an official
API, so it may change or stop working. Generated files keep working offline.
"""

import argparse
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
SPEECH = ROOT / "scripts" / "speech.json"
AUDIO = ROOT / "public" / "audio"
# Marker listing files this script made, so --force never touches human recordings.
GENERATED = AUDIO / ".generated.json"
# Clips the Khmer voices cannot say (they come out silent). Record these by hand.
TTS_UNSUPPORTED = {"letters/ddo"}  # ឌ


async def synth(text: str, out: Path, voice: str, rate: str, sem: asyncio.Semaphore) -> None:
    async with sem:
        for attempt in range(3):
            try:
                out.parent.mkdir(parents=True, exist_ok=True)
                await edge_tts.Communicate(text, voice, rate=rate).save(str(out))
                return
            except Exception as e:  # network hiccups: retry with backoff
                if attempt == 2:
                    raise RuntimeError(f"{out.name}: {e}") from e
                await asyncio.sleep(1.5 * (attempt + 1))


async def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", default="km-KH-SreymomNeural", help="km-KH-SreymomNeural (female) or km-KH-PisethNeural (male)")
    ap.add_argument("--rate", default="-10%", help="speech speed, slightly slow for children")
    ap.add_argument("--force", action="store_true", help="regenerate files this script made earlier")
    ap.add_argument("--only", help="comma-separated key prefixes, e.g. letters/,phrases/")
    args = ap.parse_args()

    clips: dict[str, str] = json.loads(SPEECH.read_text(encoding="utf-8"))
    generated: set[str] = set(json.loads(GENERATED.read_text())) if GENERATED.exists() else set()
    prefixes = tuple(args.only.split(",")) if args.only else None

    todo = []
    for key, text in clips.items():
        if (prefixes and not key.startswith(prefixes)) or key in TTS_UNSUPPORTED:
            continue
        out = AUDIO / f"{key}.mp3"
        exists = any((AUDIO / f"{key}{ext}").exists() for ext in (".mp3", ".m4a", ".ogg", ".wav"))
        if exists and not (args.force and key in generated):
            continue
        todo.append((key, text, out))

    print(f"{len(clips)} clips, {len(todo)} to generate with {args.voice}")
    sem = asyncio.Semaphore(4)
    results = await asyncio.gather(
        *(synth(text, out, args.voice, args.rate, sem) for _, text, out in todo), return_exceptions=True
    )
    failed = [str(r) for r in results if isinstance(r, Exception)]
    generated |= {key for (key, _, _), r in zip(todo, results) if not isinstance(r, Exception)}
    AUDIO.mkdir(parents=True, exist_ok=True)
    GENERATED.write_text(json.dumps(sorted(generated), indent=0))

    print(f"done: {len(todo) - len(failed)} written, {len(failed)} failed")
    for f in failed:
        print("  ✗", f, file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
