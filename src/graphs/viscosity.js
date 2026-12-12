// Viscosity vs shear rate with a "shake the ketchup" slider.
import { h } from '../ui/dom.js';
import { VISCOSITY as V } from '../data/graphs.js';
import { setupCanvas, plotBox, axes, sample, lerpAt, C, D, FONT } from './canvas.js';
import { rememberBox } from './remember.js';

export function viscosityGraph() {
  let s = 0;
  const canvas = h('canvas', { class: 'gcanvas', role: 'img', 'aria-label': 'Viscosity against shear rate for Newtonian, pseudoplastic and dilatant fluids.' });
  const out = h('div', { class: 'readouts', 'aria-live': 'polite' });
  const val = (c) => lerpAt(V.rates, c.values, s);

  function draw(ctx, w, hh) {
    const b = plotBox(w, hh);
    axes(ctx, b, 'Shear rate (shake harder)', 'Viscosity');
    const X = (x) => b.x + x * b.w; const Y = (v) => b.y + b.h - (v / 100) * b.h;
    ctx.font = `600 12px ${FONT}`;
    for (const c of V.curves) {
      ctx.beginPath(); ctx.strokeStyle = D(c.color); ctx.lineWidth = 3; ctx.lineJoin = 'round';
      sample(V.rates.map((r, i) => [r, c.values[i]])).forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1]))));
      ctx.stroke();
    }
    ctx.strokeStyle = C.line2; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(s), b.y); ctx.lineTo(X(s), b.y + b.h); ctx.stroke(); ctx.setLineDash([]);
    for (const c of V.curves) {
      ctx.beginPath(); ctx.arc(X(s), Y(val(c)), 7, 0, 7); ctx.fillStyle = D(c.color); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.surface; ctx.stroke();
    }
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    for (const c of V.curves) { ctx.fillStyle = D(c.color); ctx.fillText(c.name, b.x + 16, Y(c.values[0]) - 8); }
  }
  const view = setupCanvas(canvas, draw);
  function update() {
    out.replaceChildren(...V.curves.map((c) => h('div', { class: 'readout-item', style: `--c:${c.color}` },
      h('span', { class: 'small muted' }, c.name), h('strong', { 'data-curve': c.id }, `${Math.round(val(c))}`))));
    view.redraw();
  }
  const slider = h('input', { type: 'range', min: 0, max: 100, step: 1, value: 0, class: 'slider', 'aria-label': 'Shake the ketchup: shear rate',
    oninput: (e) => { s = Number(e.target.value) / 100; update(); } });
  const box = rememberBox(V.remember);
  const el = h('section', { class: 'graph card', id: 'g-visc', 'aria-labelledby': 'g-visc-h' },
    h('h2', { id: 'g-visc-h' }, 'Viscosity vs shear rate'),
    h('p', { class: 'muted small' }, 'Teaching shapes, not measured data. Viscosity in relative units.'),
    canvas,
    h('label', { class: 'slider-row' }, h('span', null, 'Shake the ketchup'), slider),
    out,
    h('p', { class: 'caption' }, V.curves.map((c) => `${c.name}: ${c.note}`).join(' ')),
    box);
  update();
  return { el, destroy() { view.destroy(); box.destroy(); } };
}
