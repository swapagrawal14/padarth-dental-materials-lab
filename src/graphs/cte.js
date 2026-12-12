// CTE bar chart. Inlay wax is by far the tallest bar.
import { h } from '../ui/dom.js';
import { CTE } from '../data/graphs.js';
import { setupCanvas, plotBox, axes, C, FONT } from './canvas.js';
import { rememberBox } from './remember.js';

export function cteGraph() {
  const max = Math.max(...CTE.items.map((i) => i.value));
  const summary = CTE.items.map((i) => `${i.name} ${i.value}`).join(', ');
  const canvas = h('canvas', { class: 'gcanvas', role: 'img', 'aria-label': `Coefficient of thermal expansion bar chart, ${CTE.unit}, approximate: ${summary}. Inlay wax is highest.` });
  function draw(ctx, w, hh) {
    const b = plotBox(w, hh); b.h -= 8;
    axes(ctx, b, '', `CTE (${CTE.unit})`);
    const n = CTE.items.length; const slot = b.w / n; const bw = Math.min(54, slot * 0.64);
    CTE.items.forEach((it, i) => {
      const x = b.x + slot * i + (slot - bw) / 2; const bh = (it.value / max) * (b.h - 18);
      ctx.fillStyle = it.id === 'wax' ? C.coral : C.primary; ctx.fillRect(x, b.y + b.h - bh, bw, bh);
      ctx.fillStyle = C.ink; ctx.font = `600 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.fillText(`~${it.value}`, x + bw / 2, b.y + b.h - bh - 3);
      ctx.fillStyle = C.ink2; ctx.font = `${slot < 52 ? 10 : 12}px ${FONT}`; ctx.textBaseline = 'top';
      const words = it.name.split(' ');
      words.forEach((wd, k) => ctx.fillText(wd, x + bw / 2, b.y + b.h + 4 + k * 12));
    });
  }
  const view = setupCanvas(canvas, draw);
  const box = rememberBox(CTE.remember);
  const el = h('section', { class: 'graph card', id: 'g-cte', 'aria-labelledby': 'g-cte-h' },
    h('h2', { id: 'g-cte-h' }, 'Thermal expansion (CTE)'),
    h('p', { class: 'muted small' }, `Approximate values, ${CTE.unit}. Awaiting review.`),
    canvas,
    h('table', { class: 'cte-table' },
      h('caption', { class: 'small muted' }, `Approximate CTE, ${CTE.unit}`),
      h('tbody', null, CTE.items.map((i) => h('tr', null, h('th', { scope: 'row' }, i.name), h('td', null, `~${i.value}`))))),
    box);
  return { el, destroy() { view.destroy(); box.destroy(); } };
}
