# រៀន ក ខ គ — Khmer learning games for children

A static web app (Next.js 16 + React 19 + TypeScript + Tailwind 4) with 12 worlds and 58 levels:

| World | Games |
|---|---|
| អក្សរ ក–ង … យ–អ (6 worlds) | learn cards · find the letter (6 tiles) · letter ↔ picture · draw-to-match · find among 10 look-alike letters |
| រំលឹក ក–អ | review of all 33 consonants |
| ពណ៌ | colours by name, objects by colour, match colour ↔ object |
| សត្វ | animals by name, identical pairs, animal ↔ food |
| ភ្លើងស្តុប | light → what to do, action → which light, match |
| ចរាចរណ៍ | vehicles, road signs, road-safety questions, vehicle ↔ place |
| លេខខ្មែរ | ០–៩ cards, find by sound, count objects, match numeral ↔ quantity |

Progress (stars 1–3, unlocked levels, stickers) is saved in the browser's localStorage. There is no backend.

## Run

```bash
nvm use            # Node 22 (see .nvmrc)
npm install
npm run dev        # http://localhost:3000
npm test           # builds every level 30× and checks the questions are valid
npm run typecheck
npm run build      # static site in out/
npm run preview    # serve out/ locally
```

Deploy by uploading `out/` to any static host (Vercel, Netlify, GitHub Pages, a school server).

## Voice

Every instruction is spoken. For each clip the app:

1. plays a **recorded file** if `public/audio/<key>.mp3` exists;
2. otherwise uses the device's **Khmer text-to-speech** voice, if it has one;
3. otherwise stays silent. The text is always shown on screen.

Most devices have no Khmer TTS voice, so the app ships with **generated clips** in `public/audio/`:

```bash
python3 -m venv .venv && .venv/bin/pip install edge-tts   # once
npm run audio:generate    # makes any missing clips (km-KH-SreymomNeural voice)
.venv/bin/python scripts/gen-audio.py --force --voice km-KH-PisethNeural   # redo generated clips with the male voice
```

`audio:generate` collects every phrase from the level data into `scripts/speech.json`, then generates only the files that are missing, so a real recording is never overwritten. It uses the free endpoint behind Microsoft Edge's "Read aloud", not an official API, so it may stop working; the saved files keep working offline.

Known limits of the Edge voice: single letters come out very short, and **ឌ cannot be spoken at all** (it is skipped).

### VoxCPM2 voice (current clips)

The clips in `public/audio/` were generated with [VoxCPM2](https://github.com/OpenBMB/VoxCPM) (Apache-2.0, supports Khmer) through the public Hugging Face Space `openbmb/VoxCPM-Demo`:

```bash
.venv/bin/pip install gradio_client     # once
npm run audio:voxcpm                     # resumable; ~20–40 s per clip on the shared Space
HF_TOKEN=hf_xxx npm run audio:voxcpm     # optional free token → higher GPU quota
.venv/bin/python scripts/gen-audio-voxcpm.py --only letters/ka --redo   # redo one clip you don't like
```

- Every clip clones `scripts/voice-ref.wav`, so the whole app keeps one voice. Delete that file to design a new voice.
- Clips are trimmed automatically: silence, plus any stray sound after a long pause in single words.
- It replaces Edge-made clips, skips clips it already made (`public/audio/.voxcpm.json`), and never overwrites hand-made recordings.
- The previous Edge clips are backed up in `audio-backup-edge/`.

**Recording a native speaker is still the best option** for a children's app, at least for the 33 letters. Drop the files in and they take priority. Drop files into `public/audio/` using the keys below. `npm run dev` and `npm run build` pick them up automatically through `scripts/gen-audio-manifest.mjs`. The Parents page shows how many clips were found.

| Folder | Keys | Source of the text |
|---|---|---|
| `letters/` | `ka`, `kha`, `ko` … `qa` (33) | `src/data/consonants.ts` |
| `words/` | same ids as letters (example word) | `src/data/consonants.ts` |
| `phrases/` | `find-letter`, `try-again`, `praise-1` … | `src/data/phrases.ts` |
| `colors/` | `red`, `blue`, … | `src/data/topics.ts` |
| `animals/` | `dog`, `cat`, … | `src/data/topics.ts` |
| `numbers/` | `0` … `9` | `src/data/topics.ts` |
| `traffic/` | vehicle ids, `sign-<id>`, `action-<red/yellow/green>`, `safety-<id>` | `src/data/topics.ts` |

`.mp3`, `.m4a`, `.ogg` and `.wav` are all accepted.

## Code map

```
src/
  app/                    pages: home, map, play/[levelId], stickers, parents
  components/game/        GameRunner (flow + scoring), PickGame, MatchGame, LearnGame, ResultScreen, VisualView
  components/ui/          mascot, stars, prompt bar, buttons
  data/                   all content: consonants, topics, phrases, levels (world/level registry)
  lib/                    types, question builders, random helpers, audio (voice), sfx (Web Audio)
  store/progress.ts       Zustand store persisted to localStorage
```

**Adding a level:** add a `[slug, title, icon, kind, build]` entry to a world in `src/data/levels.ts`. `build()` returns questions made with `makePick`, `makeMatch` or `makeLearn`. The page, map entry, unlocking and tests pick it up automatically.

**Adding a world:** write a function like `colorsWorld()` and add it to `WORLDS`.

## Content to review

- Example words for each letter in `src/data/consonants.ts`: a teacher should check them against the alphabet chart the school uses.
- ឋ ឌ ឍ ណ have no picture word yet, so the picture games skip them. Add `word` + `emoji` (or an illustration) when chosen.
- Pictures are system emoji, so they look slightly different on each OS. For a consistent look, swap `VisualView` to render illustrations, or bundle Twemoji/OpenMoji SVGs.
# kmeng-rean
