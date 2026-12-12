# Padarth — Dental Materials Lab

A free, browser-based, learn-by-doing lab for dental materials, built for BDS students and MDS aspirants. Mix it, cast it, cure it, break it, and see why it went right or wrong.

Status: v0.1 part 1 (shell, design system, Atlas). See [SPEC.md](SPEC.md) for the plan and [AGENTS.md](AGENTS.md) for contributor (and AI agent) rules.

## What exists
- App shell: hash router (`#/`, `#/labs`, `#/atlas`, `#/atlas/<id>`, `#/traps`, `#/graphs`), top bar on desktop, bottom tab bar on phones, "Hinglish tips" toggle (saved in localStorage).
- Design system in `src/styles/tokens.css` (one colour per Set, 8 px spacing, 44 px touch targets).
- Home with a Three.js rubber mixing bowl hero (pauses off screen, static image if WebGL is unavailable), three cards and the 10 Sets.
- Atlas: 27 topics across 10 Sets with search, Set filter chips, key facts, mnemonics (English or Hinglish), TRAP / BOUNCER boxes, and cause → fix tables for casting defects and denture porosities. Items awaiting review show an "Under review" badge.
- Labs, Traps and Graphs are "Coming soon" pages.

## Run it
```
npm install
npm run build   # bundles app.js + app.css and copies the site into public/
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
