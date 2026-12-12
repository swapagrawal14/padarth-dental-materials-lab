// The animated procedure steps. Each returns a promise that resolves when the animation ends.
// `S` is the scene API from scene.js. Everything works with or without WebGL.
import { easeOut, lerp } from './anim.js';
import { mixState } from './model.js';
import { placeBubbles } from './bubbles.js';
import { play, loop, haptic } from '../../ui/sound.js';
import { holdPour } from './hold.js';

const BOWL = { x: -0.95, z: 0.35 };
const WATER_ML_MAX = 60;

// Cylinder level follows W/P live (100 g powder, so W/P 0.30 = 30 ml).
export function setWaterLevel(S, wp) {
  S.p.cwater.scale.y = Math.min(1, (wp * 100) / WATER_ML_MAX) * 1.7;
  S.draw();
}

export function setTray(S, inputs) {
  S.p.smear.visible = inputs.additive === 'saliva' && !inputs.rinsed;
  S.draw();
}

export function reset(S, inputs) {
  const p = S.p;
  S.flush();
  p.cyl.position.copy(p.cylHome); p.cyl.rotation.set(0, 0, 0);
  p.stream.visible = false; p.flow.hide(); p.steam.visible = false; p.lid.visible = false;
  p.bowl.position.set(BOWL.x, 0, BOWL.z); p.bowl.rotation.set(0, 0, 0); p.liquid.rotation.set(0, 0, 0);
  p.scoop.position.copy(p.scoopHome.pos); p.scoop.rotation.copy(p.scoopHome.rot);
  p.sheap.visible = true; p.jmound.scale.y = 0.45;
  p.pile.scale.set(1, 0.001, 1);
  p.spatula.position.set(-0.2, 0.28, 1.35); p.spatula.rotation.set(0.1, 0.4, -1.1);
  p.fill.visible = false; p.fill.scale.set(1, 1, 0.001);
  p.bubbles.count = 0; S.paste.kick(0, 0, 0); p.vib.position.set(1.15, 0, 0.75);
  S.paint({ vol: 0 });
  if (S.focus) S.focus([-0.2, 0.45, 0.15], 1, 0.01);
  setWaterLevel(S, inputs.wp);
  setTray(S, inputs);
}

// A curved stream from (x, y0, z) down to (x, y1, z). kind 'water' or 'mix' (see stream.js).
function streamBetween(p, x, y0, y1, z, kind = 'water', dx = 0) {
  p.stream.visible = false;
  p.flow.set({ x, y: y0, z }, { x: x + dx, y: y1, z }, kind, performance.now() / 1000);
}

export async function pourWater(S, inputs, held = null) {
  const p = S.p, cyl = p.cyl;
  const home = p.cylHome.clone();
  const atBowl = { x: BOWL.x + 0.85, y: 1.55, z: BOWL.z };
  const lvl0 = p.cwater.scale.y;
  const boil = inputs.temp === 100;
  let pouring = false;
  p.steam.visible = boil;
  p.steam.position.set(0, 0.45, 0);
  S.pose('water');
  await S.tween(0.6, (t) => {
    cyl.position.set(lerp(home.x, atBowl.x, t), lerp(home.y, atBowl.y, t), lerp(home.z, atBowl.z, t));
    S.draw();
  });
  const lipX = (rot) => cyl.position.x - 0.9 * Math.sin(rot);
  const lipY = (rot) => cyl.position.y + 0.9 * Math.cos(rot);
  // Tap: the whole cylinder pours by itself. Hold the cylinder: it pours while the pointer is down and pauses when released.
  if (held && held.down) await holdPour(S, held, { lvl0, lipX, lipY, bowlZ: BOWL.z, stream: (x, y0, y1, z) => streamBetween(p, x, y0, y1, z) });
  else {
    await S.tween(1.7, (t) => {
      const tilt = easeOut(Math.min(1, t * 1.6)) * 1.3;
      cyl.rotation.z = tilt;
      if (t > 0.25 && !pouring) { pouring = true; play('pour', { volume: 0.6 }); haptic([15, 30, 15]); }
      const left = Math.max(0, 1 - Math.max(0, (t - 0.25) / 0.75));
      p.cwater.scale.y = lvl0 * left;
      streamBetween(p, lipX(tilt), lipY(tilt), 0.3, BOWL.z);
      if (t >= 0.25 && t < 1) S.paste.kick(0, 0, 0.9);
      if (t < 0.25 || t >= 1) p.flow.hide();
      S.paint({ vol: 0.5 * (1 - left), cons: 0, gloss: 1, tint: 0 });
    }, (x) => x);
  }
  p.flow.hide();
  await S.tween(0.6, (t) => {
    cyl.rotation.z = 1.3 * (1 - t);
    cyl.position.set(lerp(atBowl.x, home.x, t), lerp(atBowl.y, home.y, t), lerp(atBowl.z, home.z, t));
    S.draw();
  });
  S.paint({ vol: 0.5, cons: 0, gloss: 1 });
}

export async function addPowder(S) {
  const p = S.p, sc = p.scoop, h = p.scoopHome;
  const jar = { x: 1.0, y: 1.0, z: -0.7 };
  const over = { x: BOWL.x + 0.65, y: 1.15, z: BOWL.z };
  S.pose('powder');
  await S.tween(0.6, (t) => { sc.position.set(lerp(h.pos.x, jar.x, t), lerp(h.pos.y, jar.y, t), lerp(h.pos.z, jar.z, t)); sc.rotation.y = lerp(h.rot.y, 0, t); S.draw(); });
  await S.tween(0.4, (t) => { sc.position.y = lerp(jar.y, 0.7, easeOut(t)); p.jmound.scale.y = 0.45 - 0.05 * t; S.draw(); });
  await S.tween(0.5, (t) => { sc.position.y = lerp(0.7, 1.15, t); S.draw(); });
  await S.tween(0.7, (t) => { sc.position.set(lerp(jar.x, over.x, t), lerp(1.15, over.y, t), lerp(jar.z, over.z, t)); S.draw(); });
  let dumped = false;
  await S.tween(1.2, (t) => {
    sc.rotation.z = lerp(0, 1.9, Math.min(1, t * 2));
    if (t > 0.3 && !dumped) { dumped = true; haptic(12); }
    p.sheap.visible = t < 0.5;
    p.pile.scale.set(1, Math.min(1, t * 1.8), 1);
    S.draw();
  }, (x) => x);
  await S.tween(0.7, (t) => {
    sc.rotation.z = lerp(1.9, 0, t);
    sc.position.set(lerp(over.x, h.pos.x, t), lerp(over.y, h.pos.y, t), lerp(over.z, h.pos.z, t));
    sc.rotation.y = lerp(0, h.rot.y, t);
    S.draw();
  });
  p.sheap.visible = true;
}

// Mixing. Hand: spatula circles. Vacuum: lid on and the bowl shakes. Seconds of real time scale with the mix time.
export async function mix(S, inputs, result) {
  const p = S.p;
  const secs = 1.4 + (inputs.time - 20) / 100 * 3.2;
  const vac = inputs.method === 'vacuum';
  const end = mixState(0, result);
  p.lid.visible = vac;
  p.spatula.visible = !vac;
  p.steam.visible = inputs.temp === 100;
  S.pose('mix');
  if (!vac) {
    const from = p.spatula.position.clone();
    await S.tween(0.5, (t) => { p.spatula.position.set(lerp(from.x, BOWL.x, t), lerp(from.y, 0.62, t), lerp(from.z, BOWL.z, t)); p.spatula.rotation.set(0.2 * t, 0, lerp(-1.1, -0.35, t)); S.draw(); });
  }
  const scrape = S.alive() ? loop(vac ? 'hum' : 'scrape', { volume: 0.45 }) : { stop() {} };
  await S.tween(secs, (t) => {
    const ang = t * Math.PI * 2 * (3 + secs);
    if (vac) { p.bowl.position.x = BOWL.x + Math.sin(ang * 3) * 0.02; p.bowl.rotation.z = Math.sin(ang * 2) * 0.015; }
    else {
      // Figure-8 path; the stir point (in the paste's own space) drives ripples and folds.
      p.spatula.position.set(BOWL.x + Math.sin(ang * 0.5) * 0.27, 0.62, BOWL.z + Math.sin(ang) * 0.13);
      p.liquid.updateWorldMatrix(true, false);
      const q = p.spatula.position.clone(); p.liquid.worldToLocal(q);
      S.paste.stir(q.x, q.z, true);
    }
    p.liquid.rotation.y = ang * 0.5;
    p.pile.scale.y = Math.max(0.001, 1 - Math.min(1, t * 2.5));
    const k = Math.min(1, t * 1.3);
    S.paint({ vol: lerp(0.5, 1, k), cons: lerp(0, end.consistency, k), gloss: lerp(1, end.gloss, k), tint: result.flags.includes('contaminated') ? k : 0 });
  }, (x) => x);
  scrape.stop(); S.paste.stir(0, 0, false);
  p.bowl.position.x = BOWL.x; p.bowl.rotation.z = 0;
  if (!vac) {
    await S.tween(0.5, (t) => { p.spatula.position.set(lerp(BOWL.x, -0.2, t), lerp(0.62, 0.28, t), lerp(BOWL.z, 1.35, t)); p.spatula.rotation.set(0.2 * (1 - t), 0.4 * t, lerp(-0.35, -1.1, t)); S.draw(); });
  }
  p.lid.visible = false;
  p.spatula.visible = true;
  p.steam.visible = false;
}

// Pour into the tray on the vibrator. With vibration the air bubbles shake out down to the result's porosity.
export async function pourTray(S, inputs, result) {
  const p = S.p, b = p.bowl;
  const finalN = Math.round(Math.min(48, result.porosity / 100 * 48 * 1.3));
  const startN = inputs.vibration ? Math.min(48, finalN + 22) : finalN;
  const to = { x: 0.05, y: 0.95 };
  const st = mixState(0, result);
  const paint = (vol) => S.paint({ vol, cons: st.consistency, gloss: st.gloss, tint: result.flags.includes('contaminated') ? 1 : 0 });
  p.fill.visible = true;
  S.pose('pour', 1);
  play('pour', { volume: 0.6 }); haptic([20, 40, 20]);
  await S.tween(0.7, (t) => { b.position.set(lerp(BOWL.x, to.x, t), lerp(0, to.y, t), lerp(BOWL.z, 0.75, t)); S.draw(); });
  await S.tween(1.6, (t) => {
    const tilt = -Math.min(1, t * 2.5) * 0.95;
    b.rotation.z = tilt; p.liquid.rotation.z = -tilt;
    p.fill.scale.z = Math.max(0.001, t);
    paint(1 - 0.8 * t);
    const lipX = b.position.x + 0.92 * Math.cos(tilt), lipY = b.position.y + 0.64 - 0.92 * Math.sin(-tilt) * 0.0;
    if (t > 0.9) p.flow.hide(); else streamBetween(p, Math.min(lipX + 0.1, 1.15), lipY, 0.55 + 0.17 * t, 0.75, 'mix', 0.06);
    if (t > 0.5) placeBubbles(p, startN);
    S.draw();
  }, (x) => x);
  p.flow.hide();
  placeBubbles(p, startN);
  const hum = inputs.vibration && S.alive() ? loop('hum', { volume: 0.5 }) : null;
  if (hum) haptic([30, 30, 30, 30, 30]);
  let shown = startN;
  // Vibrate (or not), then return the bowl.
  const shake = inputs.vibration ? 1.8 : 0.6;
  await S.tween(shake, (t) => {
    if (inputs.vibration) {
      p.vib.position.x = 1.15 + Math.sin(t * 160) * 0.012;
      p.vib.position.y = Math.abs(Math.sin(t * 190)) * 0.008;
      const n = Math.round(lerp(startN, finalN, t));
      for (; shown > n; shown--) p.pops.pop(shown - 1);
      placeBubbles(p, n);
    }
    b.rotation.z = lerp(-0.95, 0, Math.min(1, t * 2)); p.liquid.rotation.z = -b.rotation.z;
    S.draw();
  }, (x) => x);
  hum && hum.stop();
  p.vib.position.set(1.15, 0, 0.75);
  await S.tween(0.7, (t) => { b.position.set(lerp(to.x, BOWL.x, t), lerp(to.y, 0, t), lerp(0.75, BOWL.z, t)); S.draw(); });
  p.liquid.visible = false;
  placeBubbles(p, finalN);
}
