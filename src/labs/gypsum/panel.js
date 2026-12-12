import { h } from '../../ui/dom.js';
import { WP, PRODUCTS, TEMPS, ADDITIVES, MIXING } from '../../data/labs/gypsum.js';
import { recommendedWP } from './model.js';

// Controls. `until` is the last procedure step at which a group can still be changed
// (0 measure water, 1 add powder, 2 mix, 3 vibrate and pour).
const fmt = (v) => v.toFixed(2);

export function createPanel(onChange) {
  const groups = [];
  const group = (key, until, title, body, note) => {
    const el = h('fieldset', { class: 'ctl', 'data-key': key }, h('legend', null, title), body, note ? h('p', { class: 'small muted ctl-note' }, note) : null);
    const g = { key, until, el };
    groups.push(g);
    return g;
  };
  const chips = (key, items, label) => {
    const wrap = h('div', { class: 'chips', role: 'group', 'aria-label': label });
    const btns = items.map((it) => h('button', { type: 'button', class: 'chip', 'data-v': String(it.id), 'aria-pressed': 'false', onclick: () => onChange({ [key]: it.id }) }, it.short || it.label || it.name));
    wrap.append(...btns);
    return { wrap, btns, items };
  };

  const product = chips('product', PRODUCTS, 'Product');
  const temp = chips('temp', TEMPS, 'Water temperature');
  const additive = chips('additive', ADDITIVES, 'Additive');
  const method = chips('method', MIXING.methods, 'Mixing method');

  // W/P slider with a marker for the recommended value.
  const readout = h('output', { class: 'wp-read mono' });
  const range = h('input', { type: 'range', min: WP.min, max: WP.max, step: WP.step, 'aria-label': 'Water to powder ratio', oninput: () => onChange({ wp: Number(range.value) }) });
  const mark = h('span', { class: 'rec-mark', 'aria-hidden': 'true' });
  const markLbl = h('span', { class: 'rec-lbl small' });
  const nudge = (d) => h('button', { type: 'button', class: 'nudge', 'aria-label': d > 0 ? 'More water' : 'Less water', onclick: () => onChange({ wp: Math.round((Number(range.value) + d) * 100) / 100 }) }, d > 0 ? '+' : '\u2212');
  const nudges = [nudge(-0.01), nudge(0.01)];
  const wpBody = h('div', { class: 'wp' }, h('div', { class: 'wp-row' }, nudges[0], h('div', { class: 'slider' }, range, mark), nudges[1]), h('div', { class: 'wp-meta' }, readout, markLbl));

  const timeRead = h('output', { class: 'mono' });
  const time = h('input', { type: 'range', min: MIXING.time.min, max: MIXING.time.max, step: MIXING.time.step, 'aria-label': 'Mixing time in seconds', oninput: () => onChange({ time: Number(time.value) }) });
  const vib = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': 'false', onclick: () => onChange({ vibration: vib.getAttribute('aria-checked') !== 'true' }) }, h('span', { class: 'knob' }), h('span', { class: 'sw-lbl' }));
  const rinse = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': 'false', onclick: () => onChange({ rinsed: rinse.getAttribute('aria-checked') !== 'true' }) }, h('span', { class: 'knob' }), h('span', { class: 'sw-lbl' }, 'Rinse impression under water'));
  const disinf = h('button', { type: 'button', class: 'switch', role: 'switch', 'aria-checked': 'false', onclick: () => onChange({ disinfected: disinf.getAttribute('aria-checked') !== 'true' }) }, h('span', { class: 'knob' }), h('span', { class: 'sw-lbl' }, 'Disinfect impression'));

  const gProd = group('product', 0, '1 · Product', product.wrap);
  const gWp = group('wp', 0, '2 · Water : powder (W/P)', wpBody);
  const gTemp = group('temp', 0, '3 · Water temperature', temp.wrap);
  const gAdd = group('additive', 0, '4 · Additive', additive.wrap);
  const gRinse = group('rinse', 3, 'Impression care', h('div', { class: 'switches' }, rinse, disinf));
  const gMethod = group('method', 2, '5 · Mixing', method.wrap);
  const gTime = group('time', 2, 'Mixing time', h('div', { class: 'time-row' }, time, timeRead));
  const gVib = group('vibration', 3, '6 · Vibration', vib);

  const el = h('div', { class: 'lab-panel' }, gProd.el, gWp.el, gTemp.el, gAdd.el, gRinse.el, gMethod.el, gTime.el, gVib.el);

  const press = (c, v) => c.btns.forEach((b) => { const on = b.dataset.v === String(v); b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); });
  const sw = (b, on) => { b.setAttribute('aria-checked', String(!!on)); b.classList.toggle('on', !!on); };

  // inputs: current values; locked: keys fixed by the level; step: procedure step; showRinse: show impression care.
  function update(inputs, locked, step, showRinse) {
    press(product, inputs.product); press(temp, inputs.temp); press(additive, inputs.additive); press(method, inputs.method);
    range.value = inputs.wp;
    readout.textContent = `W/P ${fmt(inputs.wp)} = ${Math.round(inputs.wp * 100)} ml water per 100 g powder`;
    const rec = recommendedWP(inputs.product);
    mark.style.left = `${((rec - WP.min) / (WP.max - WP.min)) * 100}%`;
    markLbl.textContent = `Recommended for ${PRODUCTS.find((p) => p.id === inputs.product).short}: ${fmt(rec)}`;
    time.value = inputs.time;
    timeRead.textContent = `${inputs.time} s`;
    sw(vib, inputs.vibration); vib.querySelector('.sw-lbl').textContent = inputs.vibration ? 'Vibration on' : 'Vibration off';
    sw(rinse, inputs.rinsed); sw(disinf, inputs.disinfected);
    for (const g of groups) {
      const off = locked.includes(g.key) || step > g.until;
      g.el.disabled = off;
      g.el.classList.toggle('locked', off);
      g.el.hidden = g.key === 'rinse' && !showRinse;
    }
  }
  return { el, update };
}
