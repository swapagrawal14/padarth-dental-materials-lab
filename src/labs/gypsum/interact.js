import { Vector3 } from 'three';
import { lerp } from './anim.js';
import { loop, haptic } from '../../ui/sound.js';

const BOWL = { x: -0.95, z: 0.35 };
const REST = { x: -0.2, y: 0.28, z: 1.35 };
const tmp = new Vector3();

// Pointer interaction on top of the 3D canvas. Invisible hit areas follow the bowl and the measuring cylinder on screen.
// They are extras: every action also has a button, so the hit areas are hidden from assistive tech.
// hooks: { canStir(), canPour(), onPour() }
export function createInteract(stage, S, hooks) {
  if (!S.ok) return { dispose() {}, update() {}, get stirring() { return false; } };
  const p = S.p;
  const mk = (cls, label) => {
    const d = document.createElement('div');
    d.className = `hit ${cls}`; d.setAttribute('aria-hidden', 'true'); d.dataset.testid = label;
    stage.append(d);
    return d;
  };
  const bowlHit = mk('hit-bowl', 'hit-bowl'), cylHit = mk('hit-cyl', 'hit-cyl');
  const held = { down: false };
  let active = false, phase = 0, ang = 0, lx = 0, ly = 0, ox = 0, oz = 0, scrape = null, tick = 0, back = false;

  const place = (el, obj, r, dx = 0, dy = 0) => {
    const rect = S.screenRect(obj, r);
    if (!rect) return;
    const s = Math.max(44, rect.r * 2);
    el.style.cssText = `left:${rect.x + dx - s / 2}px;top:${rect.y + dy - s / 2}px;width:${s}px;height:${s}px;cursor:${hooks.canStir() || hooks.canPour() ? 'pointer' : 'default'}`;
  };

  const stop = () => {
    if (!active) return;
    active = false;
    scrape && scrape.stop(); scrape = null;
    if (hooks.canStir()) {
      const sp = p.spatula, from = sp.position.clone();
      back = true;
      S.tween(0.5, (t) => {
        sp.position.set(lerp(from.x, REST.x, t), lerp(from.y, REST.y, t), lerp(from.z, REST.z, t));
        sp.rotation.set(lerp(0.2, 0.1, t), 0.4 * t, lerp(-0.35, -1.1, t));
      }).then(() => { back = false; });
    }
  };

  bowlHit.addEventListener('pointerdown', (e) => {
    if (!hooks.canStir()) return;
    e.preventDefault();
    bowlHit.setPointerCapture(e.pointerId);
    active = true; lx = e.clientX; ly = e.clientY;
    const r = bowlHit.getBoundingClientRect();
    ox = (e.clientX - r.left) / r.width * 2 - 1; oz = (e.clientY - r.top) / r.height * 2 - 1;
    S.flush();
    p.spatula.visible = true;
    scrape = loop('scrape', { volume: 0.45 });
    haptic(10);
  });
  bowlHit.addEventListener('pointermove', (e) => {
    if (!active) return;
    const dx = e.clientX - lx, dy = e.clientY - ly, d = Math.hypot(dx, dy);
    lx = e.clientX; ly = e.clientY;
    const r = bowlHit.getBoundingClientRect();
    ox = (e.clientX - r.left) / r.width * 2 - 1; oz = (e.clientY - r.top) / r.height * 2 - 1;
    if (d > 0.5) ang += (Math.atan2(dy, dx) - ang) * 0.1;
    phase += d * 0.035;
    tick += d;
    if (tick > 60) { tick = 0; haptic(8); }
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) bowlHit.addEventListener(ev, stop);
  // Tap pours it all. Holding keeps the stream running and releasing pauses it (see hold.js).
  cylHit.addEventListener('pointerdown', (e) => {
    held.down = true;
    try { cylHit.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
    if (hooks.canPour()) { e.preventDefault(); hooks.onPour(held); }
  });
  const release = () => { held.down = false; };
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cylHit.addEventListener(ev, release);

  return {
    get stirring() { return active; },
    update(dt, t) {
      place(bowlHit, p.bowl, 0.95, 0, 0);
      place(cylHit, p.cyl, 0.62, 0, 0);
      if (!active || back) return;
      if (!hooks.canStir()) { stop(); return; }
      phase += dt * 0.9;
      // Figure-8 (Lissajous) rotated to the drag direction, nudged towards where the finger is.
      const a = Math.sin(phase) * 0.27, b = Math.sin(phase * 2) * 0.13;
      const c = Math.cos(ang), s = Math.sin(ang);
      const tx = BOWL.x + a * c - b * s + ox * 0.1, tz = BOWL.z + a * s + b * c + oz * 0.1;
      const sp = p.spatula;
      sp.position.x += (tx - sp.position.x) * Math.min(1, dt * 9);
      sp.position.y += (0.62 - sp.position.y) * Math.min(1, dt * 7);
      sp.position.z += (tz - sp.position.z) * Math.min(1, dt * 9);
      sp.rotation.set(0.2, 0, -0.35);
      p.liquid.updateWorldMatrix(true, false);
      tmp.copy(sp.position); p.liquid.worldToLocal(tmp);
      S.paste.stir(tmp.x, tmp.z, true);
      p.liquid.rotation.y += dt * (0.4 + S.paste.energy * 1.6);
    },
    dispose() { stop(); bowlHit.remove(); cylHit.remove(); },
  };
}
