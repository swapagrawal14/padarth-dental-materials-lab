// Gypsum Ulta Rule: W/P slider with live strength and setting expansion readouts.
import { h } from '../ui/dom.js';
import { GYPSUM as G } from '../data/graphs.js';
import { setupCanvas, plotBox, axes, sample, lerpAt, areaUnder, tween, C, D, FONT } from './canvas.js';
import { rememberBox } from './remember.js';

export function gypsumGraph() {
  let wp = G.start;
  const canvas = h('canvas', { class: 'gcanvas', role: 'img', 'aria-label': 'Gypsum strength falls and setting expansion rises as the water to powder ratio rises.' });
  const strength = h('strong', { 'data-out': 'strength' }); const expansion = h('strong', { 'data-out': 'expansion' }); const wpOut = h('strong', { 'data-out': 'wp' });
  const S = (x) => lerpAt(G.wp, G.strength, x); const E = (x) => lerpAt(G.wp, G.expansion, x);

  function draw(ctx, w, hh) {
    const b = plotBox(w, hh); b.h -= 14;
    axes(ctx, b, 'Water : powder ratio (W/P)', 'Relative index', 14);
    const X = (x) => b.x + ((x - G.min) / (G.max - G.min)) * b.w; const Y = (v) => b.y + b.h - (v / 100) * b.h;
    ctx.font = `12px ${FONT}`; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (const t of [0.2, 0.3, 0.4, 0.5]) ctx.fillText(t.toFixed(2), X(t), b.y + b.h + 2);
    for (const [vals, color] of [[G.strength, D('#c0504d')], [G.expansion, D('#3b5ba5')]]) {
      const pts = sample(G.wp.map((x, i) => [x, vals[i]])).map((p) => [X(p[0]), Y(p[1])]);
      areaUnder(ctx, pts, b.y + b.h, color);
      ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 3;
      pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.stroke(); ctx.restore();
    }
    ctx.font = `600 12px ${FONT}`; ctx.textBaseline = 'bottom';
    G.markers.forEach((m, i) => {
      ctx.strokeStyle = C.primary; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(m.wp), b.y); ctx.lineTo(X(m.wp), b.y + b.h); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.primary; ctx.textAlign = i ? 'right' : 'left';
      ctx.fillText(`${m.label} ${m.wp.toFixed(2)}`, X(m.wp) + (i ? -4 : 4), b.y + 14 + i * 16);
    });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(wp), b.y); ctx.lineTo(X(wp), b.y + b.h); ctx.stroke();
    for (const [v, color] of [[S(wp), D('#c0504d')], [E(wp), D('#3b5ba5')]]) {
      ctx.beginPath(); ctx.arc(X(wp), Y(v), 14, 0, 7); ctx.fillStyle = color + '33'; ctx.fill();
      ctx.beginPath(); ctx.arc(X(wp), Y(v), 7, 0, 7); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.surface; ctx.stroke();
    }
    ctx.textAlign = 'left'; ctx.fillStyle = D('#c0504d'); ctx.fillText('Strength', b.x + 6, b.y + b.h - 4);
    ctx.fillStyle = D('#3b5ba5'); ctx.fillText('Setting expansion', b.x + 80, b.y + b.h - 4);
  }
  let cancel = () => {};
  const view = setupCanvas(canvas, draw, (x) => {
    const b = plotBox(canvas.getBoundingClientRect().width, canvas.getBoundingClientRect().height);
    cancel(); set(Math.max(G.min, Math.min(G.max, G.min + ((x - b.x) / b.w) * (G.max - G.min))));
  });
  const glide = (to) => { cancel(); cancel = tween(wp, to, 450, (v) => set(v, true)); };
  const slider = h('input', { type: 'range', min: G.min, max: G.max, step: G.step, value: G.start, class: 'slider', 'aria-label': 'Water to powder ratio',
    oninput: (e) => { cancel(); set(Number(e.target.value)); } });
  function set(v, raw) {
    wp = raw ? v : Math.round(v * 100) / 100; slider.value = String(wp);
    wpOut.textContent = wp.toFixed(2); strength.textContent = `${Math.round(S(wp))} / 100`; expansion.textContent = `${Math.round(E(wp))} / 100`;
    const hit = G.markers.find((m) => Math.abs(m.wp - wp) < 0.005);
    note.textContent = hit ? `${hit.label} sits at W/P ${hit.wp.toFixed(2)} (teaching approximation).` : 'Move the slider or jump to a product.';
    view.redraw();
  }
  const note = h('p', { class: 'caption' });
  const box = rememberBox(G.remember);
  const el = h('section', { class: 'graph card', id: 'g-gypsum', 'aria-labelledby': 'g-gypsum-h' },
    h('h2', { id: 'g-gypsum-h' }, 'Gypsum: the Ulta Rule'),
    h('p', { class: 'muted small' }, 'Teaching approximations on a 0 to 100 index, not measured data.'),
    canvas,
    h('p', { class: 'small muted drag-hint' }, 'Tip: drag on the graph to change W/P.'),
    h('label', { class: 'slider-row' }, h('span', null, 'W/P ratio'), slider),
    h('div', { class: 'readouts' },
      h('div', { class: 'readout-item' }, h('span', { class: 'small muted' }, 'W/P'), wpOut),
      h('div', { class: 'readout-item' }, h('span', { class: 'small muted' }, 'Relative strength'), strength),
      h('div', { class: 'readout-item' }, h('span', { class: 'small muted' }, 'Setting expansion'), expansion)),
    h('div', { class: 'chips' }, G.markers.slice().reverse().map((m) => h('button', { type: 'button', class: 'chip', onclick: () => glide(m.wp) }, `${m.label} (${m.wp.toFixed(2)})`))),
    note, box);
  set(G.start);
  return { el, destroy() { view.destroy(); box.destroy(); } };
}
