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

// draw(ctx, w, h) gets CSS pixels. onPoint(x, y) gets CSS pixel coords of a tap.
export function setupCanvas(canvas, draw, onPoint) {
  const ctx = canvas.getContext('2d');
  let w = 0; let h = 0;
  function redraw() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    w = r.width; h = r.height;
    const bw = Math.round(w * dpr); const bh = Math.round(h * dpr);
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    ctx.setTransform(bw / w, 0, 0, bh / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
  }
  const ro = new ResizeObserver(redraw);
  ro.observe(canvas);
  document.addEventListener('padarth-theme', redraw);
  const down = (e) => {
    if (!onPoint) return;
    const r = canvas.getBoundingClientRect();
    onPoint(e.clientX - r.left, e.clientY - r.top);
  };
  canvas.addEventListener('pointerdown', down);
  redraw();
  return { redraw, destroy() { ro.disconnect(); document.removeEventListener('padarth-theme', redraw); canvas.removeEventListener('pointerdown', down); } };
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
