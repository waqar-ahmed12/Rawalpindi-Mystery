# The Silent City: project context for Claude Code

A murder-mystery puzzle game set in Rawalpindi, monsoon 1933, played on the real 1929 Survey of India map. The owner is Waqar Ahmed. He is from **Tanch** (today's Tench Bhatta), and Tanch must stay at the heart of the story.

## Read these first

1. `design/DESIGN.md` covers the story, the killer, the characters, the chapters, Tanch's role, the multiplayer plan, art, sound and the tech choices.
2. `design/PUZZLES.md` covers every puzzle with its solution and three hints. P01–P06 are in the Phase 1 slice.
3. `research/world_notes.md` explains what the map shows and what history is verified, and marks what is fiction and what is unconfirmed.
4. `research/gazetteer.json` holds the 377 places read from the map, with pixel coordinates on `assets/map/scan-000.jpg` (5853×4048). The scale is 267 px per km.
5. `design/STORY.md`, `design/LANGUAGE.md` and `design/SCRIPT.md` are **story v2, drafts waiting for Waqar's approval.**
   - Once approved, STORY.md replaces DESIGN.md sections 1–3.
   - LANGUAGE.md defines the two language versions: English, and Apni Boli, where each character speaks their own language.
   - SCRIPT.md has the lines in both versions.
   - Before building from either version of the story, check whether he has approved v2.

## Rules (from the brief)

- The map wins for geography. Never invent facts about the real map.
- Real people (Budhan Bai, Sujan Singh, Dhan Raj Sehgal) are never villains. Mark every invention as fiction in the Archive.
- Plain, specific writing. No glow, gradients, emojis or rounded app buttons. The look is ink and watercolour on survey paper.
- No synthetic singing voice, and no synthesized azaan or kirtan; those are shown as captions.
- Content lives in `src/content/*.json`. Puzzle logic is pure TypeScript in `src/logic/` and is tested.
- Every state change goes through `store.dispatch(action)`. The action log is the hook for multiplayer later: one laptop hosts and the others join over the same Wi-Fi.
- Commit after each working step. Stop at the end of each phase and show Waqar.

## Stack

Vite + TypeScript, DOM/SVG UI, a canvas map viewer, Tone.js for audio, Vitest and Playwright. Phaser was ruled out because the DOM is needed to render Urdu Nastaliq, Gurmukhi and Gujarati correctly.

Commands: `npm install` · `npm run dev` · `npm test` · `npm run build` · `npm run e2e` · `npm run research` (regenerates the map tiles and gazetteer; needs Python with Pillow and scikit-image).

## Status (9 Dec 2026, evening)

**Phase 0: done.** Map tiles, gazetteer, Lei auto-trace, world notes, DESIGN and PUZZLES.

**Phase 1, the vertical slice: playable on `main`.**
- `index.html`, `src/main.ts` and `src/ui/app.ts` wire the engine, map, scenes and puzzles together.
- The CSS is done.
- Scenes are redrawn as layered ink and watercolour, with portraits of every character.
- Puzzles P01 and P03–P06 work.
- `npm test` passes (20 tests) and `npm run build` passes.

**Art and music direction: being chosen on branch `style-lab`.**
- `lab.html` shows one scene with 5 art styles and 5 musical arrangements.
- Waqar **rejected all five art styles**. He wants something realistic and "old style Rawalpindi", inspired by modern games set in the past (*Pentiment*, *Sherlock Holmes Chapter One*, *Mafia: Definitive Edition*).
- The music sounded like one tune five times: same melody, all synthesized.
- Examples are in `lab/REFERENCES.md`, on that branch.
- The "ink and watercolour" rule above is therefore under review.

**New direction: local AI models on Waqar's laptop, run in ComfyUI.**
- Z-Image Turbo for images.
- ACE-Step 1.5 for instrumental music.
- Stable Audio 3 Small SFX for ambience.
- They live outside the repo, in `../image-models/`. Files, sizes, licences and download state are in `../CLAUDE.md`, the local notes kept beside the repo.

**Story v2 drafts** in `design/STORY.md`, `LANGUAGE.md` and `SCRIPT.md` are waiting for Waqar's approval.

## Next steps

1. When the downloads finish:
   - verify the checksums
   - unpack ComfyUI
   - point it at `../image-models/models/`
   - make one test background from old photos (Urdu Bazaar in 1933, morning) and show Waqar
2. Test instrumental music and ambience. Same rules: no synthetic voices, no azaan or kirtan.
3. Convert scenes only after Waqar picks a direction.
4. Still open from the old list:
   - a committed Playwright test, `e2e/chapter1.spec.ts` (the slice was only checked by ad-hoc scripts)
   - GitHub Pages, so he can play on his phone
5. GitHub: `origin` is https://github.com/waqar-ahmed12/Rawalpindi-Mystery, and it is **public**. Push `main` and `style-lab` after every commit.

## Open questions for Waqar

- Is the Pothohari in the lullaby (`src/content/lori.json`) and in Masi's lines right?
- What does he remember about Tanch (the well, the kiln, family names, crops)?
- Is his sharper 36 MB scan of the map from the old `rawalpindi-map-rag` repo still available?
