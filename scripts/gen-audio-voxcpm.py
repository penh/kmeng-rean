#!/usr/bin/env python3
"""Generate Khmer voice clips with VoxCPM2 through the public Hugging Face Space (openbmb/VoxCPM-Demo).

- Reads scripts/speech.json (key -> text; made by `npm run audio:export`).
- Every clip clones one reference voice (scripts/voice-ref.wav), so the whole app sounds like one person.
  The reference is created on the first run from VOICE_DESIGN and kept; delete it to pick a new voice.
- Clips are trimmed: leading/trailing silence, and for single words anything after the first long pause
  (the model sometimes adds a stray sound after a long silence).
- Resumable: keys already made by VoxCPM are listed in public/audio/.voxcpm.json and skipped.
  It replaces clips made by the Edge script (.generated.json) and never touches anything else,
  so hand-made recordings are safe.

Run:  npm run audio:voxcpm              (all)
      .venv/bin/python scripts/gen-audio-voxcpm.py --only letters/ddo,letters/ka
      HF_TOKEN=hf_xxx npm run audio:voxcpm   (a free Hugging Face token raises the Space's GPU quota)

VoxCPM2 is Apache-2.0. The public Space is shared and rate limited: expect ~20–40 s per clip.
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from gradio_client import Client, handle_file

ROOT = Path(__file__).resolve().parent.parent
SPEECH = ROOT / "scripts" / "speech.json"
AUDIO = ROOT / "public" / "audio"
REF_WAV = ROOT / "scripts" / "voice-ref.wav"
REF_TEXT = "សួស្តី! តោះរៀនជាមួយគ្នា!"
DONE_FILE = AUDIO / ".voxcpm.json"
EDGE_FILE = AUDIO / ".generated.json"
SPACE = "openbmb/VoxCPM-Demo"
VOICE_DESIGN = "A warm, friendly young Cambodian woman, speaking slowly and clearly to small children"
# Short items: cut everything after the first long pause.
SINGLE_WORD = ("letters/", "words/", "colors/", "animals/", "numbers/")
EXTS = (".mp3", ".m4a", ".ogg", ".wav")


def load_json(p: Path, default):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def ff(*args: str) -> str:
    r = subprocess.run(["ffmpeg", "-hide_banner", *args], capture_output=True, text=True)
    return r.stderr


def duration(p: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
        capture_output=True, text=True,
    ).stdout.strip()
    return float(out or 0)


def max_volume(p: Path) -> float:
    for line in ff("-i", str(p), "-af", "volumedetect", "-f", "null", "-").splitlines():
        if "max_volume:" in line:
            return float(line.split("max_volume:")[1].split()[0])
    return -99.0


def first_long_pause(p: Path, min_pause=0.6) -> float | None:
    for line in ff("-i", str(p), "-af", f"silencedetect=noise=-35dB:d={min_pause}", "-f", "null", "-").splitlines():
        if "silence_start:" in line:
            t = float(line.split("silence_start:")[1].split()[0])
            if t > 0.1:
                return t
    return None


def finish(wav: Path, out_mp3: Path, single_word: bool) -> None:
    """Trim and encode to mp3."""
    src = wav
    if single_word and (cut := first_long_pause(wav)) is not None:
        src = wav.with_suffix(".cut.wav")
        ff("-loglevel", "error", "-y", "-i", str(wav), "-t", f"{cut + 0.15:.3f}", str(src))
    trim = (
        "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.05,areverse,"
        "silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.12,areverse"
    )
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    tmp = out_mp3.with_suffix(".tmp.mp3")
    ff("-loglevel", "error", "-y", "-i", str(src), "-af", trim, "-ac", "1", "-ar", "24000", "-b:a", "64k", str(tmp))
    tmp.replace(out_mp3)


class Space:
    def __init__(self):
        self.client = Client(SPACE, verbose=False, token=os.environ.get("HF_TOKEN") or None)

    def generate(self, text: str, ref: Path | None) -> Path:
        kw = dict(
            text_input=text,
            control_instruction="" if ref else VOICE_DESIGN,
            reference_wav_path_input=handle_file(str(ref)) if ref else None,
            use_prompt_text=bool(ref),
            prompt_text_input=REF_TEXT if ref else "",
            cfg_value_input=2.0,
            do_normalize=False,
            denoise=False,
            api_name="/generate",
        )
        for attempt in range(8):
            try:
                return Path(self.client.predict(**kw))
            except Exception as e:
                msg = str(e)
                if "quota" in msg.lower():
                    raise SystemExit(f"\nGPU quota reached on the Space: {msg[:200]}\n"
                                     "Wait and run again (it resumes), or set HF_TOKEN for a higher quota.")
                wait = min(30 * (attempt + 1), 180)
                print(f"    busy/error ({msg[:80]}); retry in {wait}s", flush=True)
                time.sleep(wait)
        raise RuntimeError("Space kept failing")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", help="comma-separated key prefixes")
    ap.add_argument("--redo", action="store_true", help="regenerate keys VoxCPM already made")
    args = ap.parse_args()

    clips: dict[str, str] = load_json(SPEECH, {})
    done: set[str] = set(load_json(DONE_FILE, []))
    edge: set[str] = set(load_json(EDGE_FILE, []))
    prefixes = tuple(args.only.split(",")) if args.only else None

    def is_human(key: str) -> bool:
        exists = any((AUDIO / f"{key}{e}").exists() for e in EXTS)
        return exists and key not in done and key not in edge

    todo = [
        (k, t) for k, t in clips.items()
        if (not prefixes or k.startswith(prefixes)) and not is_human(k) and (args.redo or k not in done)
    ]
    print(f"{len(clips)} clips; {len(todo)} to generate with VoxCPM2 ({SPACE})", flush=True)
    if not todo:
        return 0

    space = Space()
    if not REF_WAV.exists():
        print("creating reference voice …", flush=True)
        shutil.copy(space.generate(REF_TEXT, None), REF_WAV)

    failed: list[str] = []
    with tempfile.TemporaryDirectory() as tmpdir:
        for i, (key, text) in enumerate(todo, 1):
            t0 = time.time()
            try:
                for tries in range(3):  # regenerate if the result is silent or empty
                    wav = Path(tmpdir) / "clip.wav"
                    shutil.copy(space.generate(text, REF_WAV), wav)
                    out = AUDIO / f"{key}.mp3"
                    finish(wav, out, key.startswith(SINGLE_WORD))
                    if duration(out) >= 0.15 and max_volume(out) > -30:
                        break
                    print(f"    {key}: silent/empty result, regenerating", flush=True)
                else:
                    raise RuntimeError("silent after 3 tries")
                for e in EXTS:  # drop other formats so the new mp3 is the one served
                    if e != ".mp3":
                        (AUDIO / f"{key}{e}").unlink(missing_ok=True)
                done.add(key)
                edge.discard(key)
                DONE_FILE.write_text(json.dumps(sorted(done), indent=0))
                EDGE_FILE.write_text(json.dumps(sorted(edge), indent=0))
                print(f"[{i}/{len(todo)}] {key:28} {duration(out):4.2f}s  ({time.time() - t0:4.0f}s)  {text}", flush=True)
            except SystemExit:
                raise
            except Exception as e:
                failed.append(f"{key}: {e}")
                print(f"[{i}/{len(todo)}] {key:28} FAILED: {e}", flush=True)

    print(f"\ndone: {len(todo) - len(failed)} generated, {len(failed)} failed")
    for f in failed:
        print("  ✗", f, file=sys.stderr)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
