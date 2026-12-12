# Padarth — Dental Materials Lab

A free, browser-based, learn-by-doing lab for dental materials, built for BDS students and MDS aspirants. Mix it, cast it, cure it, break it, and see why it went right or wrong.

Status: v0.1 (shell, design system, Atlas, Traps, Graphs, Lab 1 Mishran). See [SPEC.md](SPEC.md) for the plan and [AGENTS.md](AGENTS.md) for contributor (and AI agent) rules.

## What exists
- App shell: hash router (`#/`, `#/labs`, `#/atlas`, `#/atlas/<id>`, `#/traps`, `#/graphs`), top bar on desktop, bottom tab bar on phones, "Hinglish tips" toggle (saved in localStorage).
- Design system in `src/styles/tokens.css` (one colour per Set, 8 px spacing, 44 px touch targets).
- Home with a Three.js rubber mixing bowl hero (pauses off screen, static image if WebGL is unavailable), three cards and the 10 Sets.
- Atlas: 27 topics across 10 Sets with search, Set filter chips, key facts, mnemonics (English or Hinglish), TRAP / BOUNCER boxes, and cause → fix tables for casting defects and denture porosities. Items awaiting review show an "Under review" badge.
- Traps (`#/traps`): 87 PYQ-style questions (written from the cheat codes, not copied from papers) with four modes: Quick 10, Set-wise, Wrong-only retry and Bouncers only (just the 5 TRAP lines of the notes). Instant feedback, explanation, mnemonic (Hinglish aware), a link back to the Atlas, and an end screen with score, per-Set bar and a wrong list with Retry. Only the best score per mode (per Set for Set-wise) and the wrong question ids (stable ids, unknown ones ignored) are saved in localStorage (`padarth.traps`). Every Atlas topic ends with a "Test yourself" button that opens Set-wise for its Set (`#/traps?mode=set&set=N`). Questions live in `src/data/traps.js` (parts in `src/data/traps/`), all `reviewed:false`.
- Graphs (`#/graphs`): four canvas graphs, sharp on high-DPI screens. Stress-strain explorer (six materials, tap a point to label proportional limit, elastic limit, yield strength, UTS and fracture; shade resilience "gadda" and toughness "wrestler"), viscosity vs shear rate with a "shake the ketchup" slider, the gypsum Ulta Rule W/P slider (0.20 to 0.55, Type II plaster 0.45, Type IV die stone 0.22) and a CTE bar chart. Each has a "What to remember" box with a Hinglish tip. All curves are teaching shapes, not measured data. Numbers live in `src/data/graphs.js` with `reviewed:false`.
- Labs (`#/labs`): the lab index with per-level stars. Lab 1 Mishran (Gypsum) is playable at `#/lab/gypsum/<level>` (1 to 5): Perfect die, Ulta Rule, Speed controls, Contamination and Boss case. You do the procedure on a 3D bench (water, powder, mix, vibrate, pour), change W/P, product, water temperature, additive, mixing and vibration, watch the time-lapse, then get a result card with strength, setting expansion, porosity, surface, stars, a Why section and a Hinglish tip. Stars are saved in localStorage (`padarth.lab.gypsum.stars`). The scene pauses off screen, caps devicePixelRatio at 2 and shows a message if WebGL is missing. The model is a pure function in `src/labs/gypsum/model.js`; every number is a teaching approximation (`reviewed:false`, see [REVIEW.md](REVIEW.md)). Atlas gypsum topics link to the lab with "Try it in the lab".
- Traps explanations ("why") give a real reason for each answer, not just a repeat of it.

## Run it
```
npm install
npm run build   # bundles app.js + app.css and copies the site into public/
npm test        # node tests for the gypsum lab model and levels
npm run dev     # serves the repo root locally; run npm run build after editing src/
```
Only `three` and `esbuild` are used. Fonts (Inter, mono) are self-hosted; there are no runtime network requests.

## Layout
```
index.html  build.mjs  vercel.json
src/main.js          router + boot
src/ui/              shell, pages, state, dom helpers
src/three/hero.js    hero scene
src/styles/          tokens.css + component CSS
src/data/sets.js     the 10 Sets (names, colours)
src/data/materials/  one module per Set (set01-properties.js ... set10-bonding.js)
fonts/ media/ docs/
```
`app.js` and `app.css` at the root are build outputs that are committed, as in Taar. `public/` is not committed. Screenshots are in `docs/screenshots/`.

## Adding Atlas data
Add a topic object to the Set's module in `src/data/materials/`: `id`, `set`, `title`, `nickname`, `summary`, `tip: {en, hi}` (Hinglish in Latin script), `keyFacts` built with `fact(label, value, unit, source, underReview)`, `traps` built with `trap(text, why)`, optional `causeFix` rows, and `relatedLab`. Every fact needs a `source` and `reviewed:false`. Anything uncertain goes into [REVIEW.md](REVIEW.md). Then run `npm run build`.

An educational aid, not a clinical reference. Values follow commonly taught textbook figures; follow your department and your teachers.

Made by Dr. Swapnil Agrawal, Udaipur.
