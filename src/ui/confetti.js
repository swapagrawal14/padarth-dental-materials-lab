// Canvas confetti burst. Does nothing under prefers-reduced-motion.
const COLORS = ['#e07a5f', '#0f5c61', '#f2cc8f', '#3b5ba5', '#5b4a8a', '#81b29a'];

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function confetti({ count = 90, x = 0.5, y = 0.35 } = {}) {
  if (reducedMotion()) return;
  const c = document.createElement('canvas');
  c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
  const w = c.width = innerWidth, h = c.height = innerHeight;
  document.body.append(c);
  const ctx = c.getContext('2d');
  const bits = Array.from({ length: count }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 6 + Math.random() * 9;
    return { x: x * w, y: y * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, s: 5 + Math.random() * 6, c: COLORS[(Math.random() * COLORS.length) | 0] };
  });
  let t0 = performance.now();
  const frame = (now) => {
    const dt = Math.min(2, (now - t0) / 16.7); t0 = now;
    ctx.clearRect(0, 0, w, h);
    let live = 0;
    for (const b of bits) {
      b.vy += 0.28 * dt; b.vx *= 0.995; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      if (b.y > h + 20) continue;
      live++;
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); ctx.restore();
    }
    if (live && c.isConnected) requestAnimationFrame(frame); else c.remove();
  };
  requestAnimationFrame(frame);
  setTimeout(() => c.remove(), 6000);
}
