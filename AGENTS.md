# AGENTS.md — rules for any AI agent (Kiro, Hark, others) working on Padarth

Read this file and SPEC.md fully before writing code.

## Ground rules
1. **Branch + PR only.** Never commit to `main` directly. Branch name: `kiro/<short-topic>` or `hark/<short-topic>`. One feature per PR.
2. **Don't break what exists.** Never delete or rewrite another module to make yours work. Add, don't replace. If a shared file (router, nav, styles) must change, keep the change minimal and explain it in the PR.
3. **Facts live in data files** (`src/data/...`) with a `source` string and `reviewed:false`. Never invent numbers. If unsure, put the item in `REVIEW.md` under "Needs review".
4. **No new runtime network requests**, no analytics, no CDNs. Fonts and libraries are bundled.
5. **Dependencies:** only `three` and `esbuild` (dev). Ask in the PR before adding anything else.
6. **Phone first.** Test at 412×915 portrait and 1280×800. Touch targets ≥ 44 px.
7. **Credit line** in footer and README: "Made by Dr. Swapnil Agrawal".
8. **Never** publish, deploy, post, or change repo settings. Only open PRs.

## Project layout
```
index.html            entry, loads app.css + app.js
build.mjs             esbuild bundle src/main.js -> app.js, src/styles/*.css -> app.css
vercel.json           build copies static site into public/
src/main.js           router + boot
src/ui/               shell, nav, components (dial, slider, card, toast)
src/labs/<lab>/       one folder per lab: scene.js, panel.js, sim.js, result.js
src/data/materials/   material facts
src/data/labs/        lab variables, ideal windows, defects, levels
src/data/traps.js     MCQs
src/graphs/           interactive graphs (canvas)
src/three/            shared Three.js helpers (renderer, lights, env, models)
fonts/  media/  docs/
```

## PR checklist (paste into every PR description)
- [ ] `npm install && npm run build` passes
- [ ] 0 console errors on `#/` and the new routes
- [ ] Checked 412×915 and 1280×800 (screenshots attached)
- [ ] New facts in data files with sources; REVIEW.md updated
- [ ] README updated if user-facing

## Style
- Vanilla ES modules, small files (< 400 lines), clear names, comments only where the science is non-obvious.
- CSS variables for colours in `src/styles/tokens.css`. Set colours: set1 teal #2f6f73, set2 blue #3b5ba5, set3 coral #e07a5f, set4 red #c0504d, set5 purple #5b4a8a, set6 indigo #4a4a8a, set7 slate-teal #3f6e78, set8 sky #4f7fc0, set9 brown #5a4636, set10 teal #3f7480.
- Hinglish tips: every tip has `en` and `hi` (Hinglish in Latin script) fields.
