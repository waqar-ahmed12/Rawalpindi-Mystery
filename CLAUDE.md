# The Silent City: project context for Claude Code

A murder-mystery puzzle game set in Rawalpindi, monsoon 1933, played on the real 1929 Survey of India map. The owner is Waqar Ahmed. He is from **Tanch** (today's Tench Bhatta), and Tanch must stay at the heart of the story.

## Read these first

1. `design/DESIGN.md` covers the story, the killer, the characters, the chapters, Tanch's role, the multiplayer plan, art, sound and the tech choices.
2. `design/PUZZLES.md` covers every puzzle with its solution and three hints. P01–P06 are in the Phase 1 slice.
3. `research/world_notes.md` explains what the map shows and what history is verified, and marks what is fiction and what is unconfirmed.
4. `research/gazetteer.json` holds the 377 places read from the map, with pixel coordinates on `assets/map/scan-000.jpg` (5853×4048). The scale is 267 px per km.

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

## Status (9 Dec 2026)

**Phase 0: done** (map tiles, gazetteer, Lei auto-trace, world notes, DESIGN, PUZZLES).

**Phase 1 (vertical slice): in progress.** The written parts are not yet wired together.

| Area | Files |
|---|---|
| Core | `src/core/store.ts` (state + reducer + action log), `save.ts` (3 slots + autosave), `settings.ts`, `dom.ts` |
| Logic | `src/logic/puzzles.ts` (P01, P03–P06), `travel.ts`, `zoroastrian.ts` |
| Tests | `tests/logic.test.ts` |
| Content | `src/content/script.json` (scenes, hotspots and dialogue for the prologue, Tanch, lane and bridge), `places.json`, `routes.json`, `clues.json`, `people.json`, `glossary.json`, `lori.json`, `register.json` |
| Art | `src/art/kit.ts` (filters, figure silhouettes), `portraits.ts`, `scenes.ts` (`tanch`, `lane` 1933/1948, `bridge`; see `SCENE_ART`) |
| Audio | `src/audio/audio.ts` (ambience: river, bazaar, village; the lori on bansuri + harmonium; sfx) |
| UI | `src/ui/mapView.ts` (modes browse / travel / findTanch / entryPoint), `dialogue.ts` (+ Toast), `puzzles.ts` (P03 register, P04 body, P06 footprints, hint widget), `notebook.ts`, `panels.ts` (save/load, settings, debug) |
| Styles | `src/styles/main.css` |

## Next steps

1. **Write `index.html`, `src/main.ts` and `src/ui/app.ts`.** App must:
   - import the fonts (`@fontsource/...`, Latin plus the script subsets only) and `main.css`
   - create the layers `#scene`, `#map`, `#dialogue`, `#overlay`, `#card`, `#toast`, `#hud`, and a title screen
   - run the `script.json` command interpreter: `say`, `if` (conditions like `flag:` / `clue:` / `solved:` / `place:`, `!` to negate, arrays mean AND), `set`, `clue`, `place`, `meet`, `lori`, `letter`, `puzzle` (p03, p04, p06 open panels; p05 opens the map in `entryPoint` mode using `ELIMINATED_BY` for wrong-pick feedback, then adds `clue-entered-bridge`), `map` (findTanch → go to `prologueAfter`; travel → go to the place's scene), `goto`, `card`, `music`, `chapter`, `end`
   - handle `onEnterFirst` and `onEnter`, and render hotspots from their `x,y,w,h` on a 1600×900 stage
   - add parallax on `[data-depth]`, autosave on scene change, and keys: N notebook, M map, Esc menu, backtick debug
   - after P03 is solved, run `afterRegister`; on `end: "slice"`, show an end card plus Then & Now
2. Add CSS for the map chrome (`.map-banner`, `.map-tip`, `.map-card`, `.map-zoom`, `.map-close`, `.map-credit`, `.map-folds`) and the puzzle panels (`.register`, `.ledger`, `.frags`, `.letter-build`, `.body-puzzle`, `.prints-puzzle`, `.findings`, etc.).
3. Run `npm test` and `npm run build`. Then write `e2e/chapter1.spec.ts`, a Playwright test that plays the slice from the title through P01 → Tanch → lane → bridge (P04, P05) → lane P03 → end card.
4. Take screenshots of each scene, judge the art honestly, and improve it. Create `design/ART_TODO.md`.
5. Turn on GitHub Pages (build to `dist/`, base `./`) so Waqar can play on his phone.

## Open questions for Waqar

- Is the Pothohari in the lullaby (`src/content/lori.json`) and in Masi's lines right?
- What does he remember about Tanch (the well, the kiln, family names, crops)?
- Is his sharper 36 MB scan of the map from the old `rawalpindi-map-rag` repo still available?
