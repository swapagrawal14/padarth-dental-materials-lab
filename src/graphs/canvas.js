// Canvas helper: backing store = CSS size x devicePixelRatio, redraws on resize.
// Colours follow the active theme (CSS tokens), read at draw time.
const tok = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const C = {
  get ink() { return tok('--ink'); }, get ink2() { return tok('--ink2'); }, get muted() { return tok('--muted'); },
  get line() { return tok('--line'); }, get line2() { return tok('--line2'); }, get primary() { return tok('--primary-ink'); },
  get coral() { return tok('--coral'); }, get surface() { return tok('--surface'); },
};
// Data colours (curves, dots): lifted towards white in dark mode so they stay readable on the dark plot.
export const D = (hex) => {
  if (document.documentElement.dataset.theme !== 'dark' || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const m = (i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.45 + 255 * 0.55).toString(16).padStart(2, '0');
  return `#${m(1)}${m(3)}${m(5)}`;
};
export const FONT = 'Inter, system-ui, sans-serif';

// draw(ctx, w, h) gets CSS pixels. onPoint(x, y) gets CSS pixel coords of a tap, and of a drag while pressed.
// Curves "draw in" with a left-to-right wipe when the canvas first scrolls into view; call play() to replay it.
const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function setupCanvas(canvas, draw, onPoint) {
  const ctx = canvas.getContext('2d');
  let w = 0; let h = 0; let prog = reduce() ? 1 : 0; let raf = 0; let pressed = false;
  function grid(b) {
    ctx.save(); ctx.strokeStyle = C.line; ctx.globalAlpha = 0.55; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
    for (let i = 1; i < 5; i++) { const y = Math.round(b.y + (b.h * i) / 5) + 0.5; ctx.beginPath(); ctx.moveTo(b.x, y); ctx.lineTo(b.x + b.w, y); ctx.stroke(); }
    for (let i = 1; i < 6; i++) { const x = Math.round(b.x + (b.w * i) / 6) + 0.5; ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x, b.y + b.h); ctx.stroke(); }
    ctx.restore();
  }
  function redraw() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    const bw = Math.round(w * dpr); const bh = Math.round(h * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    ctx.setTransform(bw / w, 0, 0, bh / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    grid(plotBox(w, h));
    ctx.save();
    if (prog < 1) { const e = 1 - Math.pow(1 - prog, 3); ctx.beginPath(); ctx.rect(0, 0, 44 + e * (w - 44) + 2, h); ctx.clip(); }
    draw(ctx, w, h);
    ctx.restore();
  }
  function play(ms = 900) {
    if (reduce()) { prog = 1; redraw(); return; }
    cancelAnimationFrame(raf); prog = 0; const t0 = performance.now();
    const step = (t) => { prog = Math.min(1, (t - t0) / ms); redraw(); if (prog < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  const ro = new ResizeObserver(redraw);
  ro.observe(canvas);
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); play(); } }, { threshold: 0.35 });
  io.observe(canvas);
  document.addEventListener('padarth-theme', redraw);
  const at = (e) => { const r = canvas.getBoundingClientRect(); onPoint(e.clientX - r.left, e.clientY - r.top, e.type); };
  const down = (e) => { if (!onPoint) return; pressed = true; at(e); };
  const move = (e) => { if (onPoint && pressed) at(e); };
  const up = () => { pressed = false; };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  redraw();
  return { redraw, play, destroy() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('padarth-theme', redraw); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); } };
}

// Smoothly tween a number (used by sliders and chips). Returns a cancel function.
export function tween(from, to, ms, onStep) {
  if (reduce()) { onStep(to); return () => {}; }
  let raf = 0; const t0 = performance.now();
  const step = (t) => { const k = Math.min(1, (t - t0) / ms); const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; onStep(from + (to - from) * e); if (k < 1) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

// Soft gradient fill under a sampled curve (pts in canvas pixels).
export function areaUnder(ctx, pts, baseY, color) {
  if (!pts.length) return;
  const g = ctx.createLinearGradient(0, Math.min(...pts.map((p) => p[1])), 0, baseY);
  g.addColorStop(0, color + '55'); g.addColorStop(1, color + '00');
  ctx.beginPath(); ctx.moveTo(pts[0][0], baseY); pts.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.lineTo(pts[pts.length - 1][0], baseY); ctx.closePath();
  ctx.fillStyle = g; ctx.fill();
}

// Plot box inside the canvas leaving room for axis labels.
export const plotBox = (w, h) => ({ x: 44, y: 14, w: Math.max(40, w - 44 - 14), h: Math.max(40, h - 14 - 34) });

export function axes(ctx, b, xl, yl, dy = 0) {
  ctx.strokeStyle = C.line2; ctx.lineWidth = 1; ctx.fillStyle = C.muted; ctx.font = `12px ${FONT}`;
  ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x, b.y + b.h); ctx.lineTo(b.x + b.w, b.y + b.h); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(xl, b.x + b.w / 2, b.y + b.h + 10 + dy);
  ctx.save(); ctx.translate(14, b.y + b.h / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'middle'; ctx.fillText(yl, 0, 0); ctx.restore();
}

// Catmull-Rom sampling through control points (x strictly increasing).
export function sample(pts, n = 14) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]; const p1 = pts[i]; const p2 = pts[i + 1]; const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n; const t2 = t * t; const t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}

export const lerpAt = (xs, ys, x) => {
  if (x <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * ((x - xs[i - 1]) / (xs[i] - xs[i - 1]));
  return ys[ys.length - 1];
};
