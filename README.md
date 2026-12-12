<p align="center">
  <img src="docs/media/banner.png" alt="Padarth: Dental Materials Lab. Mix it. Cast it. Cure it. Break it. Then learn why." width="100%">
</p>

<h3 align="center">Dental materials, learnt by doing.</h3>
<p align="center">A free, browser-based lab for BDS students and MDS aspirants: do the procedure, change the variables, see the consequence, then remember why.</p>

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/version-v0.1-0f5a5e?style=flat-square">
  <img alt="three.js" src="https://img.shields.io/badge/three.js-3D%20labs-17262a?style=flat-square">
  <img alt="no tracking" src="https://img.shields.io/badge/runtime%20network-none-2e7d5b?style=flat-square">
  <img alt="phone first" src="https://img.shields.io/badge/phone-first-d65c48?style=flat-square">
  <img alt="Hinglish" src="https://img.shields.io/badge/tips-English%20%2B%20Hinglish-c9932e?style=flat-square">
</p>

<p align="center">
  <img src="docs/media/showcase-phone.png" alt="Padarth on a phone: Home, Gypsum Lab, Traps and Graphs" width="100%">
</p>

---

## ✨ What's inside

| | Module | What you do |
|---|---|---|
| 🧪 | **Labs** | Work a real procedure on a 3D bench. Lab 1 **Mishran** (Gypsum) is live with 5 levels: Perfect die, Ulta Rule, Speed controls, Contamination and a Boss case. |
| 📖 | **Atlas** | 27 topics across all 10 Sets: key facts, nicknames like *Ghamandi Kid* and *Ketchup Logic*, Hinglish mnemonics, TRAP boxes and cause → fix tables. |
| 🎯 | **Traps** | 87 PYQ-style bouncers with instant feedback, a real "why" for every answer, and four modes: Quick 10, Set-wise, Wrong-only retry and Bouncers only. |
| 📈 | **Graphs** | Play with stress-strain curves (resilience *gadda*, toughness *wrestler*), shake the ketchup on a viscosity graph, slide gypsum W/P and compare CTE. |

Flip the **Hinglish tips** switch anywhere and every mnemonic speaks your language.

## 🧪 Lab 1: Mishran (Gypsum)

<p align="center">
  <img src="docs/screenshots/lab-gypsum-l1-moment-1280x800.png" alt="Gypsum lab bench" width="49%">
  <img src="docs/screenshots/lab-gypsum-l2-result-1280x800.png" alt="Gypsum lab result card" width="49%">
</p>

Pick the product (Type II, III or IV), set the W/P ratio, water temperature, additive (K2SO4, slurry, borax, saliva...), mixing and vibration. Measure, mix, vibrate, pour, watch the time-lapse, then read the result card: strength, setting expansion, porosity, surface, stars and the reason behind it.

## 📸 More screens

<p align="center">
  <img src="docs/screenshots/atlas-index-1280x800.png" alt="Atlas index" width="49%">
  <img src="docs/screenshots/atlas-detail-casting-defects-1280x800.png" alt="Casting defects cause and fix" width="49%">
  <img src="docs/screenshots/traps-question-feedback-1280x800.png" alt="Traps feedback" width="49%">
  <img src="docs/screenshots/graphs-stress-strain-1280x800.png" alt="Stress-strain explorer" width="49%">
</p>

## 🗺️ Roadmap

| Lab | Topic | Status |
|---|---|---|
| L1 Mishran | Gypsum | ✅ Live |
| L6 Dhalaai | Casting and defects | 🔜 Next |
| L2 to L10 | Impressions, acrylic, ceramics, cements, amalgam, soldering, bonding and more | 🛠️ Planned |

Full plan in [SPEC.md](SPEC.md). Facts still waiting for a clinical check are listed in [REVIEW.md](REVIEW.md) and show an **Under review** badge in the app.

## 🚀 Run it

```bash
npm install
npm run build   # bundles app.js + chunks/ (lazy Three.js and lab code) + app.css, copies the site into public/
npm test        # node tests for the gypsum lab model and levels
npm run dev     # local server
```

Only `three` and `esbuild`. Fonts are self-hosted and the app makes no network requests at runtime.

<details>
<summary><b>Project layout and adding content</b></summary>

```
index.html  build.mjs  vercel.json
src/main.js            router + boot
src/ui/                shell, pages, state, dom helpers
src/three/hero.js      home hero scene
src/labs/gypsum/       Lab 1: scene, procedure, levels, pure model + tests
src/atlas/ src/traps/ src/graphs/
src/data/              sets, materials (one file per Set), traps, graphs, labs
src/styles/            tokens.css + component CSS
docs/                  source notes, screenshots, media
```

**Atlas topic:** add an object to the Set's file in `src/data/materials/` with `id`, `set`, `title`, `nickname`, `summary`, `tip: {en, hi}`, `keyFacts` (via `fact()`), `traps` (via `trap()`), optional `causeFix` and `relatedLab`. Every fact needs a `source` and `reviewed:false`; anything uncertain goes into REVIEW.md.

**Contributing (humans and AI agents):** follow [AGENTS.md](AGENTS.md). Work on a branch, open a PR, never commit to `main`.
</details>

---

<p align="center"><b>Made by Dr. Swapnil Agrawal</b>, Udaipur<br>
<sub>An educational aid, not a clinical reference. Values follow commonly taught textbook figures; follow your department and your teachers.</sub></p>
