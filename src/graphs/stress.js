// Stress-strain explorer: six teaching curves, tap a point to label it, shade resilience and toughness.
import { h } from '../ui/dom.js';
import { STRESS, STRESS_POINTS, STRESS_NOTE, STRESS_REMEMBER } from '../data/graphs.js';
import { setupCanvas, plotBox, axes, sample, areaUnder, C, D, FONT } from './canvas.js';
import { rememberBox } from './remember.js';

export function stressGraph() {
  const st = { id: 'ceramic', point: null, res: false, tough: false };
  const cur = () => STRESS.find((m) => m.id === st.id);
  const canvas = h('canvas', { class: 'gcanvas', role: 'img', 'aria-label': 'Stress-strain teaching curves. Ceramic has the steepest slope.' });
  const readout = h('p', { class: 'readout', 'aria-live': 'polite' });
  const slope = (m) => m.points[m.marks.pl][1] / m.points[m.marks.pl][0];

  const tx = (b, x) => b.x + x * b.w;
  const ty = (b, y) => b.y + b.h - y * b.h * 1.05;

  function shade(ctx, b, m, endIdx, fill) {
    const upto = m.points[endIdx][0];
    const s = sample(m.points).filter((p) => p[0] <= upto + 1e-9);
    ctx.beginPath(); ctx.moveTo(tx(b, 0), ty(b, 0));
    for (const p of s) ctx.lineTo(tx(b, p[0]), ty(b, p[1]));
    ctx.lineTo(tx(b, upto), ty(b, 0)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }

  function draw(ctx, w, hh) {
    const b = plotBox(w, hh); const m = cur();
    axes(ctx, b, 'Strain', 'Stress');
    if (st.tough) shade(ctx, b, m, m.marks.fr, 'rgba(224,122,95,.30)');
    if (st.res) shade(ctx, b, m, m.marks.pl, 'rgba(15,92,97,.45)');
    const line = (mm, color, width, dash) => {
      ctx.beginPath(); ctx.setLineDash(dash || []); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round';
      sample(mm.points).forEach((p, i) => (i ? ctx.lineTo(tx(b, p[0]), ty(b, p[1])) : ctx.moveTo(tx(b, p[0]), ty(b, p[1]))));
      ctx.stroke(); ctx.setLineDash([]);
    };
    const cer = STRESS[0];
    if (m !== cer) {
      line(cer, '#5b4a8a66', 2, [6, 5]);
      const e = cer.points[cer.marks.pl];
      ctx.fillStyle = D('#5b4a8a'); ctx.font = `600 12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('Ghamandi Kid', tx(b, e[0]) + 6, ty(b, e[1]) - 14);
    }
    if (/^#[0-9a-f]{6}$/i.test(D(m.color))) areaUnder(ctx, sample(m.points).map((p) => [tx(b, p[0]), ty(b, p[1])]), ty(b, 0), D(m.color));
    ctx.save(); ctx.shadowColor = D(m.color); ctx.shadowBlur = 10; line(m, D(m.color), 3.5); ctx.restore();
    if (m === cer) {
      const e = m.points[m.marks.pl];
      ctx.fillStyle = D(m.color); ctx.font = `600 12px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('Steepest: Ghamandi Kid', tx(b, e[0]) + 8, ty(b, e[1] * 0.55));
    }
    // Mark dots, one per distinct point
    const seen = new Map();
    for (const k of STRESS_POINTS) { const i = m.marks[k.key]; seen.set(i, [...(seen.get(i) || []), k.key]); }
    for (const [i, keys] of seen) {
      const p = m.points[i]; const on = keys.includes(st.point);
      ctx.beginPath(); ctx.arc(tx(b, p[0]), ty(b, p[1]), on ? 8 : 5, 0, 7);
      ctx.fillStyle = on ? C.coral : C.surface; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = D(m.color); ctx.stroke();
    }
    if (st.point) {
      const p = m.points[m.marks[st.point]]; const lab = STRESS_POINTS.find((k) => k.key === st.point).label;
      ctx.font = `600 13px ${FONT}`; const tw = ctx.measureText(lab).width + 14;
      let lx = tx(b, p[0]) - tw / 2; lx = Math.max(b.x + 2, Math.min(lx, b.x + b.w - tw - 2));
      let ly = ty(b, p[1]) - 40; if (ly < 2) ly = ty(b, p[1]) + 16;
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(lx, ly, tw, 24, 6); ctx.fill();
      ctx.fillStyle = C.surface; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lab, lx + 7, ly + 12);
    }
  }
  const view = setupCanvas(canvas, draw, (x, y, type) => {
    if (type === 'pointermove' && !st.point) return;
    const b = plotBox(canvas.getBoundingClientRect().width, canvas.getBoundingClientRect().height); const m = cur();
    let best = null; let bd = Infinity;
    for (const k of STRESS_POINTS) {
      const p = m.points[m.marks[k.key]]; const d = Math.hypot(tx(b, p[0]) - x, ty(b, p[1]) - y);
      if (d < bd) { bd = d; best = k.key; }
    }
    select(best);
  });

  function select(key) {
    st.point = key; update();
  }
  function update() {
    const m = cur();
    for (const btn of picks.children) btn.setAttribute('aria-pressed', String(btn.dataset.id === st.id));
    for (const btn of marks.children) btn.setAttribute('aria-pressed', String(btn.dataset.key === st.point));
    resBtn.setAttribute('aria-pressed', String(st.res)); toughBtn.setAttribute('aria-pressed', String(st.tough));
    const k = STRESS_POINTS.find((p) => p.key === st.point);
    readout.textContent = k ? `${m.name}: ${k.label}. ${k.hint}` : `${m.name}: ${m.note} Tap a point on the curve or a button below.`;
    caption.textContent = `Steepest slope = most rigid = ceramic (Ghamandi Kid). ${m.id === 'ceramic' ? `Slope of Ceramic: ${slope(m).toFixed(1)}` : `Slope of ${m.name}: ${slope(m).toFixed(1)}, ceramic: ${slope(STRESS[0]).toFixed(1)}`} (teaching units).`;
    view.redraw();
  }
  const picks = h('div', { class: 'chips', role: 'group', 'aria-label': 'Material' }, STRESS.map((m) =>
    h('button', { type: 'button', class: 'chip', 'data-id': m.id, onclick: () => { st.id = m.id; st.point = null; update(); view.play(700); } }, m.name)));
  const marks = h('div', { class: 'chips', role: 'group', 'aria-label': 'Labelled points' }, STRESS_POINTS.map((k) =>
    h('button', { type: 'button', class: 'chip', 'data-key': k.key, onclick: () => select(k.key) }, k.label.replace(' (UTS)', ''))));
  const resBtn = h('button', { type: 'button', class: 'chip tog res', onclick: () => { st.res = !st.res; update(); } }, 'Resilience (gadda)');
  const toughBtn = h('button', { type: 'button', class: 'chip tog tough', onclick: () => { st.tough = !st.tough; update(); } }, 'Toughness (wrestler)');
  const caption = h('p', { class: 'caption strong' });
  const box = rememberBox(STRESS_REMEMBER);
  const el = h('section', { class: 'graph card', id: 'g-stress', 'aria-labelledby': 'g-stress-h' },
    h('h2', { id: 'g-stress-h' }, 'Stress-strain explorer'),
    h('p', { class: 'muted small' }, `${STRESS_NOTE}. Not to scale.`),
    picks, canvas, readout,
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Shading' }, resBtn, toughBtn),
    marks, caption, box);
  update();
  return { el, destroy() { view.destroy(); box.destroy(); } };
}
