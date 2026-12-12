import { h } from '../../ui/dom.js';
import { hinglish } from '../../ui/state.js';
import { RULES } from '../../data/labs/gypsum.js';
import { BOSS_LABELS } from './levels.js';
import { countUp } from '../../ui/ring.js';

const SURFACE = {
  smooth: ['Smooth and sharp', 'good'], rough: ['Rough with bubbles', 'bad'], chalky: ['Soft and chalky', 'bad'], unset: ['Never set, still a slurry', 'bad'],
};
const NOTES = {
  boilingWater: 'Boiling water (100 \u00B0C) stops the setting reaction, so nothing hardened.',
  tooMuchWater: 'Too much water for this product: weaker set and more setting expansion (Ulta Rule).',
  tooLittleWater: 'Very little water: hard to mix and pour, and air stays trapped.',
  noVibration: 'No vibration, so air bubbles stayed in the surface.',
  handMixed: 'Hand mixing traps more air than vacuum mixing.',
  chalky: 'Saliva or blood left a soft, chalky surface.',
  notDisinfected: 'The impression was not disinfected.',
};

const STAR = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.4 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';
export const starIcon = () => h('span', { class: 'si', html: STAR });
export const stars = (n) => h('span', { class: 'stars', role: 'img', 'aria-label': `${n} of 3 stars` }, [0, 1, 2].map((i) => h('span', { class: i < n ? 'on' : '' }, starIcon())));

function bar(label, value, { goodHigh, limit }) {
  const fill = h('span', { class: 'fill', style: 'width:0%' });
  const good = goodHigh ? value >= limit : value <= limit;
  const num = h('strong', { class: 'mono' }, String(value));
  countUp(num, value, { ms: 900 });
  const el = h('div', { class: 'bar' }, h('div', { class: 'bar-top' }, h('span', null, label), num),
    h('div', { class: `track ${good ? 'good' : 'bad'}`, role: 'img', 'aria-label': `${label} ${value} out of 100, ${goodHigh ? 'higher' : 'lower'} is better` },
      fill, h('span', { class: 'limit', style: `left:${limit}%`, title: goodHigh ? 'Needed' : 'Maximum' })));
  requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = `${value}%`; }));
  return el;
}

function column(title, r) {
  const [sTxt, sKind] = SURFACE[r.surface];
  return h('div', { class: 'res-col' },
    title ? h('h3', null, title) : null,
    bar('Strength', r.strength, { goodHigh: true, limit: RULES.highStrength.value }),
    bar('Setting expansion', r.expansion, { goodHigh: false, limit: RULES.lowExpansion.value }),
    h('div', { class: 'surface' }, h('span', { class: 'small muted' }, 'Surface quality'), h('span', { class: `pill ${sKind}` }, sTxt)),
    h('p', { class: 'small muted times' }, r.noSet ? 'No setting time: the mix never set.' : `Working time ${r.workingTime} min \u00B7 setting time ${r.settingTime} min \u00B7 bubbles ${r.porosity}/100`));
}

// opts: lv, stage, run {result, grade}, outcome (final only), compare {title, result}, onRetry, onContinue, continueLabel, nextHref, best
export function renderResult(o) {
  const { lv, run, outcome } = o;
  const final = !!outcome;
  const pass = final ? outcome.pass : run.grade.pass;
  const n = final ? outcome.stars : run.grade.stars;
  const flags = run.result.flags.filter((f) => NOTES[f] && !(f === 'handMixed' && !run.result.flags.includes('bubbles')) && !(f === 'noVibration' && run.result.inputs.vibration));
  const tip = h('p', { class: 'tip' });
  const why = final ? h('section', { class: 'why-box' }, h('h3', null, 'Why'), h('ul', null, lv.def.why.lines.map((l) => h('li', null, l))), tip) : null;
  const syncTip = () => {
    const hi = hinglish();
    tip.hidden = !hi;
    tip.replaceChildren(h('strong', null, 'Hinglish tip: '), hi ? lv.def.why.tip.hi : '');
  };
  if (final) syncTip();
  document.addEventListener('hinglish', syncTip);

  const mistakes = final && lv.n === 5 ? h('ul', { class: 'mistakes' }, ['wp', 'temp', 'vibration'].map((k) => {
    const left = outcome.mistakes.includes(k);
    return h('li', { class: left ? 'bad' : 'good' }, `${BOSS_LABELS[k]}: ${left ? 'still there' : 'fixed'}`);
  })) : null;

  const cols = o.compare
    ? h('div', { class: 'res-cols' }, column(o.compare.title, o.compare.result), column('This pour (extra water)', run.result))
    : column(null, run.result);

  const btns = h('div', { class: 'res-actions' },
    pass && o.onContinue ? h('button', { type: 'button', class: 'btn', onclick: o.onContinue }, o.continueLabel) : null,
    pass && final && o.nextHref ? h('a', { class: 'btn', href: o.nextHref }, 'Next level') : null,
    h('button', { type: 'button', class: pass ? 'btn ghost' : 'btn', onclick: o.onRetry }, !final ? 'Retry stage' : pass ? (lv.n === 5 ? 'New case' : 'Play again') : 'Try again'),
    final ? h('a', { class: 'btn ghost', href: lv.atlas }, 'Read in Atlas') : null,
    final ? h('a', { class: 'btn ghost', href: '#/labs' }, 'All labs') : null,
    !pass && o.onContinue && !o.mustPass ? h('button', { type: 'button', class: 'btn ghost', onclick: o.onContinue }, o.continueLabel) : null);

  const head = h('header', { class: `res-head ${pass ? 'pass' : 'fail'}` },
    h('div', null, h('p', { class: 'eyebrow' }, final ? `Level ${lv.n} result` : 'Stage result'), h('h2', null, o.verdict || (pass ? 'Passed' : 'Not yet'))),
    final || run.stage.graded ? stars(n) : null);

  const el = h('section', { class: 'result card', 'aria-live': 'polite', tabindex: '-1' },
    head, o.lead ? h('p', { class: 'lead' }, o.lead) : null, mistakes, cols,
    flags.length ? h('ul', { class: 'notes' }, flags.map((f) => h('li', null, NOTES[f]))) : null,
    final && o.best != null ? h('p', { class: 'small muted' }, `Best on this level: ${o.best} of 3 stars. Saved on this device.`, o.xp ? h('span', { class: 'xp-pop' }, `+${o.xp} XP`) : null) : null,
    why, btns);
  return { el, destroy: () => document.removeEventListener('hinglish', syncTip) };
}
