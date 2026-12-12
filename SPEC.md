# Padarth — Dental Materials Lab · SPEC v0.1

Owner: Dr. Swapnil Agrawal. Sister project of Taar — Ortho Appliance Lab (https://github.com/swapagrawal14/taar-ortho-lab): same spirit, same quality bar.

## 1. Why
Dental materials is taught as lists of numbers and properties. Students memorise "Type IV W/P 0.22" without ever seeing what happens if they get it wrong. Padarth lets them **do** the procedure, change the variables, and watch the consequence (weak cast, porosity, rough surface, lost gloss), then explains the science with Hinglish mnemonics and MDS-style traps.

Core loop (borrowed from Taar): **choose → set the variables → perform → see the result → get scored → learn why.**

## 2. Audience and platform
- BDS 2nd year (dental materials), interns, MDS entrance aspirants.
- Phone first (Android Chrome, mid-range), works on desktop. Portrait layout must be excellent.
- Free, no login, no tracking, no network requests at runtime. Works offline after first load.
- Language: English UI with a **Hinglish tips** toggle (like Taar). Mnemonics are Hinglish by nature.

## 3. Tech (keep it like Taar)
- Static site, vanilla ES modules in `src/`, bundled with **esbuild** (`build.mjs`) into `app.js` + `app.css`. No framework.
- **Three.js** for 3D scenes (bowl, spatula, flask, ring, crucible, specimens). 2D canvas/SVG allowed for graphs and timelines only.
- Hash routing: `#/`, `#/lab/<id>/<level>`, `#/atlas/<material>`, `#/traps`, `#/graphs`.
- Vercel: `npm run build` copies the static site into `public/` (same as Taar's `vercel.json`).
- Self-hosted fonts in `fonts/`. Budget: first load < 2.5 MB, 60 fps target, 30 fps floor on mid-range phones.

## 4. Information architecture
Top nav: **Labs · Atlas · Traps · Graphs** + Hinglish toggle.

### 4.1 Labs (the hero)
Each lab = a scene + a control panel + a result screen. Each lab has levels; each level has a goal, a scoring rubric and a "why" panel.

| # | Lab | Hindi name | What you do | What changes |
|---|-----|-----------|-------------|--------------|
| L1 | Gypsum Mix Lab | Mishran | Pick Type I–V product, measure water and powder (W/P), water temp, mix method (hand/vacuum), spatulation time, add accelerator/retarder (K2SO4, slurry water, borax, saliva/blood contamination) | Consistency, working & setting time, compressive strength (wet/dry), setting expansion, surface quality, porosity |
| L2 | Alginate Impression Lab | | Powder:water, water temp, mixing time, tray, seat, removal (snap vs slow), storage (pour now / wrapped / in water), pour time | Tear, distortion (syneresis/imbibition), rough/chalky cast surface, accuracy score |
| L3 | Elastomer Lab | | Choose condensation / addition silicone / polyether / polysulfide, technique (putty-wash, monophase), disinfection method, pour delay | Accuracy, dimensional change, H2 bubbles (palladium), polyether swelling in immersion, shelf-life events |
| L4 | Cement Mix Lab | | GIC, zinc phosphate (incremental mixing on cool glass slab), polycarboxylate, ZOE. Powder:liquid, slab temp, mixing time, glossy check | Gloss, working/setting time, film thickness, initial pH, solubility, adhesion, failure mode |
| L5 | Denture Curing Lab | | P:L ratio (3:1), dough stage timing, packing pressure, bench cure, curing cycle (short/long, rapid heating), flask cooling | Gaseous / contraction / granular porosity at the correct locations, residual monomer, warpage |
| L6 | Casting Lab | Dhalaai | Wax pattern, sprue diameter/length/angle (45° vs 90°), reservoir, venting, debubblizer, investment (gypsum vs phosphate), burnout temp, alloy, melt temp, casting force, pickling | Shrinkage porosity, nodules, suck-back, back-pressure, pinholes, incomplete casting, fins, rough surface, misfit |
| L7 | Amalgam Lab | | Alloy type, Hg ratio, trituration time, condensation, carving, delay | γ2 phase, ε phase, strength, creep, expansion/contraction, moisture contamination (delayed expansion with Zn) |
| L8 | Composite & Bonding Lab | | Etch, prime, bond, increment thickness, cure time, light distance | Polymerisation shrinkage stress, depth of cure, bond failure, sensitivity |
| L9 | Ceramics & Shade Lab | | Choose ceramic, firing, glaze; shade matching under different lights and intensities | Metamerism, Bezold–Brücke, transformation toughening (zirconia), crack demo |
| L10 | Soldering & Welding Lab | | Flux choice (borax vs fluoride), gap, heat, laser welding Ti | Oxide removal, joint strength, penetration depth |

**MVP labs: L1 Gypsum and L6 Casting.** Others follow as add-ons.

### 4.2 Scoring (all labs)
- Every lab has an ideal window per variable (from `src/data/materials/*.js`). Score 0–100 = weighted closeness to ideal + correct sequence − errors.
- Result screen: 3D specimen (good or defective), a property bar chart vs ideal, 1–3 named defects with their cause → fix (exactly the "Gadde aur unka ilaaj" style), and a "Viva corner" with 2 likely questions.
- Stars: ★ 60+, ★★ 80+, ★★★ 95+. Progress saved in `localStorage` only.

### 4.3 Atlas
One card per material/group: composition, setting reaction, key properties (with numbers + units), uses, manipulation, defects/cause/fix, mnemonic (Hinglish), traps. Source spine: `docs/source-notes.md` (Dr. Swapnil's "Master Cheat Codes"). Each Atlas card links to the lab that exercises it.

### 4.4 Traps (MCQ "bouncers")
- PYQ-style MCQs and true/false bouncers, tagged by set (1–10) and topic. Instant explanation with the mnemonic.
- Modes: Quick 10, Set-wise, Wrong-only retry. Local stats only.
- Never claim a question is an actual PYQ unless the owner marked it; label as "PYQ-style".

### 4.5 Graphs
Interactive teaching graphs: stress–strain (elastic limit, proportional limit, yield, UTS, resilience vs toughness areas), viscosity vs shear rate (pseudoplastic), W/P vs strength/expansion (gypsum "ulta rule"), thermal expansion of investments, CTE comparison (inlay wax highest).

## 5. Data model
All facts live in data files, never hard-coded in UI:
- `src/data/materials/<id>.js` — properties with `{ value, unit, range, source, reviewed:false }`.
- `src/data/labs/<lab>.js` — variables, ideal windows, outcome rules, defects, levels.
- `src/data/traps.js` — `{ id, set, topic, q, options, answer, why, mnemonic, reviewed:false }`.
- `REVIEW.md` lists every value awaiting Dr. Swapnil's review. `reviewed:true` only she sets.

## 6. Visual direction
- Calm clinical lab aesthetic, like Taar: off-white surfaces, deep teal primary, warm accent per Set colour (the cheat-code set colours: teal, blue, coral, red, purple, brown).
- Real-feeling 3D: rubber bowl, spatula, glass slab, flask, casting ring, crucible. PBR materials, soft shadows, no cartoon.
- Big touch targets (≥ 44 px), dial/slider controls like Taar.

## 7. Accuracy rules
- Use standard textbook values (Phillips' Science of Dental Materials, Craig's, Manappallil). Each value carries its source string.
- Uncertain or debated lines go into `REVIEW.md`. Known checks already: Co-Cr overheating effect; "most common monomer in universal adhesives"; P:L 3:1 by volume vs ~2:1–2.5:1 by weight.

## 8. Roadmap
- v0.1 Shell, design system, Atlas (10 sets), Traps (≥ 60 questions), Graphs (stress–strain + gypsum).
- v0.2 L1 Gypsum Mix Lab (5 levels).
- v0.3 L6 Casting Lab (6 levels, one per defect + perfect casting).
- v0.4 L5 Denture Curing, L4 Cement.
- v0.5 L2 Alginate, L3 Elastomers.
- Later: L7–L10, printable revision sheets, promo videos.

## 9. Definition of done (every PR)
- `npm run build` passes, 0 console errors on `#/` and every new route.
- Works at 412×915 (portrait phone) and 1280×800.
- New facts are in data files with sources and listed in REVIEW.md.
- README updated if features changed. Credit: "Made by Dr. Swapnil Agrawal".
