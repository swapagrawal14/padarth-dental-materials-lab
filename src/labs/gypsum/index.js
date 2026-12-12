import { h } from '../../ui/dom.js';
import { renderNotFound } from '../../ui/pages.js';
import { TEMPS } from '../../data/labs/gypsum.js';
import { simulate, mixState } from './model.js';
import { buildLevel, gradeStage, evaluate, idealFor, LEVEL_COUNT } from './levels.js';
import { createScene } from './scene.js';
import { createPanel } from './panel.js';
import { renderResult, starIcon } from './result.js';
import { recordLab } from '../../ui/gamify.js';
import { confetti } from '../../ui/confetti.js';
import { getStars, saveStars, saveL1, loadL1 } from './progress.js';
import * as act from './actions.js';
import { createInteract } from './interact.js';
import { play as sfx, haptic } from '../../ui/sound.js';

const STEPS = [
  { label: 'Measure water', btn: 'Pour water into bowl', hint: 'Choose product, W/P, water temperature and additive. The cylinder shows the water.' },
  { label: 'Add powder', btn: 'Add powder', hint: 'One scoop of 100 g powder goes into the water.' },
  { label: 'Mix', btn: 'Mix', hint: 'Pick hand or vacuum mixing and how long to mix.' },
  { label: 'Vibrate and pour', btn: 'Pour into tray', hint: 'Vibration shakes the air bubbles out of the poured mix.' },
  { label: 'Wait', btn: 'Start time-lapse', hint: 'Watch it thicken, lose its gloss and set. The mix warms up as it sets.' },
];
const PHASE = { working: 'Working time: still workable', thickening: 'Thickening', 'initial set': 'Initial set: the gloss is gone', 'final set': 'Final set: hard' };
const fmtTime = (min) => `${String(Math.floor(min)).padStart(2, '0')}:${String(Math.floor((min % 1) * 60)).padStart(2, '0')}`;

export function renderLab(el, { level, query = {} }) {
  const n = Number(level || 1);
  if (!Number.isInteger(n) || n < 1 || n > LEVEL_COUNT) { renderNotFound(el); return () => {}; }
  let seed = Number(query.seed) || Date.now();
  let lv = buildLevel(n, seed);
  let si = 0, step = 0, busy = false, alive = true, inputs = null, runs = [], result = null, predicted = null, resultView = null, skip = false;

  // Layout
  const stage = h('div', { class: 'lab-stage', 'data-testid': 'stage' });
  const hud = h('div', { class: 'hud', 'aria-live': 'polite' });
  const glMsg = h('p', { class: 'gl-msg' }, 'Your browser could not start 3D graphics. You can still run every step; the numbers and the result card work as usual.');
  stage.append(hud, glMsg);
  const S = createScene(stage);
  const interact = createInteract(stage, S, {
    canStir: () => alive && !busy && step >= 1 && step <= 3 && S.p.liquid.visible,
    canPour: () => alive && !busy && step === 0,
    onPour: (held) => advance(held),
  });
  S.ok && S.onFrame((dt, t) => interact.update(dt, t));
  const panel = createPanel(onChange);

  const goal = h('section', { class: 'goal card' });
  const stepper = h('ol', { class: 'stepper', 'aria-label': 'Procedure' }, STEPS.map((s, i) => h('li', { 'data-i': i }, h('span', { class: 'dot' }, String(i + 1)), h('span', { class: 'lbl' }, s.label))));
  const hint = h('p', { class: 'step-hint' });
  const go = h('button', { type: 'button', class: 'btn go', onclick: () => advance() });
  const skipBtn = h('button', { type: 'button', class: 'btn ghost skip', hidden: true, onclick: () => { skip = true; S.flush(); } }, 'Skip');
  const bar = h('div', { class: 'actionbar' }, hint, h('div', { class: 'act-row' }, go, skipBtn));
  const play = h('div', { class: 'play' }, stepper, bar, panel.el);
  const slot = h('div', { class: 'res-slot' });
  const levels = h('nav', { class: 'lvl-nav', 'aria-label': 'Levels' }, Array.from({ length: LEVEL_COUNT }, (_, i) => {
    const s = getStars()[i + 1] || 0;
    return h('a', { href: `#/lab/gypsum/${i + 1}`, class: i + 1 === n ? 'on' : '', 'aria-current': i + 1 === n ? 'page' : null, 'aria-label': `Level ${i + 1}, ${s} stars` }, String(i + 1), s ? h('span', { class: 'mini' }, Array.from({ length: s }, starIcon)) : null);
  }));
  const root = h('section', { class: 'lab', style: '--c:var(--set7)' },
    h('div', { class: 'lab-head' }, h('a', { class: 'back', href: '#/labs' }, 'Labs'), h('h1', null, `Mishran \u00B7 Level ${n}: ${lv.def.title}`), levels),
    h('div', { class: 'lab-grid' }, stage, h('div', { class: 'lab-side' }, goal, play, slot)));
  el.replaceChildren(root);

  function drawGoal() {
    const st = lv.stages[si];
    goal.replaceChildren(...[
      h('p', { class: 'eyebrow' }, lv.stages.length > 1 ? `Stage ${si + 1} of ${lv.stages.length}` : lv.n === 5 ? 'Case card' : 'Your task'),
      h('p', { class: 'goal-text' }, st.text),
      lv.n === 5 ? h('p', { class: 'small muted' }, 'Three hidden mistakes: find and fix all of them before you pour.') : null,
      lv.n === 3 && lv.stages.length > 1 ? h('p', { class: 'small muted' }, 'Pick the additive that fits the need.') : null,
      lv.prediction ? h('div', { class: 'predict' }, h('p', { class: 'small' }, `Predict (optional bonus): ${lv.prediction.q}`),
        h('div', { class: 'chips' }, lv.prediction.options.map((o, i) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(predicted === i), disabled: step > 0 || busy, onclick: () => { predicted = i; drawGoal(); } }, o)))) : null].filter(Boolean));
  }

  const hudText = () => {
    const ml = Math.round(inputs.wp * 100);
    const temp = TEMPS.find((t) => t.id === inputs.temp);
    hud.replaceChildren(h('span', { class: 'hud-a' }, `${ml} ml water : 100 g powder`), h('span', { class: 'hud-b' }, `W/P ${inputs.wp.toFixed(2)} \u00B7 ${temp ? temp.label : ''}`));
  };

  function sync() {
    panel.update(inputs, lv.stages[si].locked, step, lv.n === 4);
    stepper.querySelectorAll('li').forEach((li, i) => { li.classList.toggle('done', i < step); li.classList.toggle('cur', i === step); if (i === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    go.textContent = STEPS[step] ? STEPS[step].btn : '';
    go.disabled = busy;
    hint.textContent = STEPS[step] ? STEPS[step].hint : '';
    hudText();
  }

  function onChange(patch) {
    if (busy || step > 3) return;
    inputs = { ...inputs, ...patch };
    if (patch.wp != null) { inputs.wp = Math.min(0.55, Math.max(0.2, patch.wp)); act.setWaterLevel(S, inputs.wp); }
    if ('rinsed' in patch) act.setTray(S, inputs);
    sync();
  }

  function startStage() {
    const st = lv.stages[si];
    inputs = { ...st.inputs };
    step = 0; busy = false; result = null; skip = false;
    resultView && resultView.destroy(); resultView = null;
    slot.replaceChildren();
    play.hidden = false; goal.hidden = false; root.classList.remove('done');
    act.reset(S, inputs);
    drawGoal(); sync();
  }

  async function advance(held) {
    if (busy || step > 4) return;
    busy = true; sync();
    const i = step;
    if (i === 0) await act.pourWater(S, inputs, held && held.down !== undefined ? held : null);
    else if (i === 1) await act.addPowder(S);
    else if (i === 2) { result = simulate(inputs); await act.mix(S, inputs, result); }
    else if (i === 3) { result = simulate(inputs); await act.pourTray(S, inputs, result); }
    else if (i === 4) { await timeLapse(); if (!alive) return; return finish(); }
    if (!alive) return;
    step = i + 1; busy = false; drawGoal(); sync();
  }

  async function timeLapse() {
    const end = result.noSet ? 20 : result.settingTime * 1.7;
    skipBtn.hidden = false; skip = false;
    S.pose('set', 0.9);
    const mark = result.noSet ? '' : `initial set at ${fmtTime(result.settingTime)}`;
    const tint = result.flags.includes('contaminated') ? 1 : 0;
    await S.tween(8, (t) => {
      const e = t * end;
      const m = mixState(e, result);
      S.paint({ trayOnly: true, cons: m.consistency, gloss: m.gloss, heat: m.heat, tint });
      hud.replaceChildren(h('span', { class: 'hud-a mono' }, `Time ${fmtTime(e)} min`), h('span', { class: 'hud-b' }, result.noSet ? 'Nothing is happening: no reaction' : `${PHASE[m.phase]} \u00B7 ${mark}`));
    }, (x) => x);
    skipBtn.hidden = true;
    const fin = mixState(end, result);
    S.paint({ trayOnly: true, cons: fin.consistency, gloss: fin.gloss, heat: fin.heat, tint });
  }

  function finish() {
    const st = lv.stages[si];
    const run = { stage: st, result, grade: gradeStage(lv, st, result, { predictionCorrect: predicted != null && predicted === lv.prediction?.answer }) };
    runs = runs.slice(0, si); runs.push(run);
    busy = false; step = 5;
    const last = si === lv.stages.length - 1;
    play.hidden = true;
    root.classList.add('done');
    const o = { lv, run, onRetry: () => (run.grade.pass && last ? restartLevel() : startStage()) };
    if (!last) {
      o.verdict = lv.n === 4 ? 'The cast is soft and chalky' : run.grade.pass ? 'Stage passed' : 'Not yet';
      o.lead = lv.n === 4 ? 'Saliva leaves the surface soft and chalky and slows the set. Now fix the impression and pour again.' : run.grade.pass ? 'Good. Now the opposite case.' : 'Check the setting time against what the case needs.';
      o.continueLabel = lv.n === 4 ? 'Fix it and re-pour' : 'Next stage';
      o.mustPass = lv.n === 3;
      o.onContinue = () => { si += 1; startStage(); };
      if (lv.n === 4) o.run.grade.pass = true;
    } else {
      const outcome = evaluate(lv, runs);
      o.outcome = outcome;
      o.verdict = outcome.pass ? (outcome.stars === 3 ? 'Perfect' : 'Passed') : lv.n === 5 ? 'Mistakes left' : 'Not yet';
      const prev = getStars()[lv.n] || 0;
      o.best = outcome.pass ? saveStars(lv.n, outcome.stars) : prev;
      o.xp = recordLab(lv.n, outcome.stars, outcome.pass, prev).gained;
      o.nextHref = lv.n < LEVEL_COUNT ? `#/lab/gypsum/${lv.n + 1}` : null;
      if (lv.n === 1) saveL1(runs[0].result.inputs);
      if (lv.n === 2) {
        const l1 = loadL1();
        o.compare = { title: l1 ? 'Your level 1 die' : 'Reference die (right W/P)', result: l1 ? simulate(l1) : idealFor('diestone') };
        o.lead = outcome.pass ? 'Same die stone, more water: weaker and it expands more.' : 'Add clearly more water than the recommended W/P to see the effect.';
      }
      if (lv.n === 4) o.lead = outcome.pass ? 'Rinsed and disinfected, the die is hard and smooth.' : 'Rinse and disinfect the impression before pouring.';
      if (lv.n === 5) o.lead = lv.boss.card.text;
    }
    const good = o.outcome ? o.outcome.pass : run.grade.pass;
    sfx(good ? 'chime' : 'buzz', { volume: 0.6 }); haptic(good ? [30, 50, 30] : [80]);
    resultView = renderResult(o);
    if (o.outcome && o.outcome.pass && o.outcome.stars === 3) confetti();
    slot.replaceChildren(resultView.el);
    goal.hidden = true;
    resultView.el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    resultView.el.focus({ preventScroll: true });
  }

  function restartLevel() {
    if (lv.n === 5) { seed = Date.now(); lv = buildLevel(5, seed); }
    si = 0; runs = []; predicted = null;
    startStage();
  }

  startStage();
  return () => {
    alive = false;
    interact.dispose();
    resultView && resultView.destroy();
    S.dispose();
  };
}
