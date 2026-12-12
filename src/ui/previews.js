// Tiny looping previews for the three home feature cards, drawn on a canvas in JS (no video files).
// Each preview is paused when off screen and drawn once, static, under prefers-reduced-motion.
const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const TAU = Math.PI * 2;

const DRAW = {
  // Labs: a bowl of paste that is stirred, thickening over the loop
  labs(c, w, h, t) {
    const k = (t % 6) / 6, cx = w / 2, cy = h * 0.58, rx = w * 0.3, ry = h * 0.16;
    c.fillStyle = cssVar('--primary'); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(cx - rx, cy); c.quadraticCurveTo(cx, cy + h * 0.5, cx + rx, cy); c.fill();
    c.fillStyle = k < 0.5 ? '#bcd8da' : '#efe6c8'; c.beginPath(); c.ellipse(cx, cy, rx * 0.88, ry * 0.8, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(cx, cy, rx * (0.25 + i * 0.22) , ry * (0.2 + i * 0.18), t * (1.4 + k), 0, Math.PI * 1.3); c.stroke(); }
    const sx = cx + Math.sin(t * 2) * rx * 0.5, sy = cy + Math.sin(t * 4) * ry * 0.4;
    c.strokeStyle = '#b4472c'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + w * 0.16, sy - h * 0.42); c.stroke();
    c.strokeStyle = '#c9ced0'; c.lineWidth = 9; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - 2, sy + 4); c.stroke();
  },
  // Traps: a question card, options lighting up, a tick on the right one
  traps(c, w, h, t) {
    const step = Math.floor((t % 6) / 1.5), f = (t % 1.5) / 1.5;
    c.fillStyle = cssVar('--ink'); c.globalAlpha = 0.14; c.fillRect(w * 0.14, h * 0.1, w * 0.72, h * 0.12); c.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const y = h * (0.3 + i * 0.22), on = step >= 1 && i === 1, bad = step === 1 && i === 0 && f < 0.5;
      c.fillStyle = on && f > 0.3 ? cssVar('--ok-bg') : bad ? cssVar('--bad-bg') : cssVar('--surface');
      c.strokeStyle = on && f > 0.3 ? cssVar('--ok') : bad ? cssVar('--bad') : cssVar('--line2'); c.lineWidth = 2;
      c.beginPath(); c.roundRect(w * 0.14, y, w * 0.72, h * 0.16, 8); c.fill(); c.stroke();
      c.fillStyle = cssVar('--muted'); c.globalAlpha = 0.5; c.fillRect(w * 0.24, y + h * 0.065, w * (0.3 + i * 0.07), h * 0.035); c.globalAlpha = 1;
    }
    if (step >= 1 && f > 0.4) { c.strokeStyle = cssVar('--ok'); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.74, h * 0.6); c.lineTo(w * 0.78, h * 0.65); c.lineTo(w * 0.83, h * 0.56); c.stroke(); }
  },
  // Atlas / Graphs: a stress-strain curve drawing itself, with a moving marker
  atlas(c, w, h, t) {
    const k = Math.min(1, (t % 5) / 3.5), x0 = w * 0.14, y0 = h * 0.82, W = w * 0.74, H = h * 0.62;
    c.strokeStyle = cssVar('--line2'); c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0 - H - 6); c.lineTo(x0, y0); c.lineTo(x0 + W + 6, y0); c.stroke();
    const pt = (u) => [x0 + u * W, y0 - H * (u < 0.6 ? u * 1.25 : 0.75 + (u - 0.6) * 0.5 - (u - 0.6) * (u - 0.6) * 1.4)];
    c.strokeStyle = cssVar('--coral'); c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    for (let u = 0; u <= k + 1e-6; u += 0.02) { const [x, y] = pt(u); if (u === 0) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    const [mx, my] = pt(k); c.fillStyle = cssVar('--primary'); c.beginPath(); c.arc(mx, my, 6, 0, TAU); c.fill();
  },
};

export function mountPreview(canvas, kind) {
  const c = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0, h = 0, raf = 0, vis = true, t0 = performance.now(), off = 0;
  const size = () => {
    const r = canvas.getBoundingClientRect(); const d = window.devicePixelRatio || 1;
    w = r.width; h = r.height;
    if (!w || !h) return;
    canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
    c.setTransform(d, 0, 0, d, 0, 0);
  };
  const draw = (t) => { if (!w) return; c.clearRect(0, 0, w, h); DRAW[kind](c, w, h, t); };
  const loop = (now) => { raf = 0; if (!vis || document.hidden) return; draw((now - t0) / 1000 + off); raf = requestAnimationFrame(loop); };
  const go = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
  const ro = new ResizeObserver(() => { size(); draw(reduce ? 4 : (performance.now() - t0) / 1000); });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) go(); });
  io.observe(canvas);
  const onTheme = () => draw(reduce ? 4 : (performance.now() - t0) / 1000);
  document.addEventListener('padarth-theme', onTheme);
  document.addEventListener('visibilitychange', go);
  size(); draw(reduce ? 4 : 0); go();
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('padarth-theme', onTheme); document.removeEventListener('visibilitychange', go); };
}
