import { loop, haptic } from '../../ui/sound.js';

// Tap-and-hold water pouring. The cylinder pours while `held.down` is true and pauses when it is released.
// The amount is the same as the tap version: the cylinder empties after about 2 s of pouring, and the paint
// call matches pourWater in actions.js. If the pointer stays up for 3 s the rest pours by itself.
export async function holdPour(S, held, { lvl0, lipX, lipY, stream, bowlZ }) {
  const p = S.p, cyl = p.cyl;
  let tilt = 0, left = 1, idle = 0, snd = null, prev = performance.now();
  haptic(12);
  while (left > 0.001) {
    const go = held.down || idle > 3;
    await S.tween(0.05, () => {
      // Real elapsed time, so the pour speed does not depend on the frame rate.
      const now = performance.now(), dt = Math.min(0.1, (now - prev) / 1000); prev = now;
      idle = held.down ? 0 : idle + dt;
      tilt += ((go ? 1.3 : 0.45) - tilt) * Math.min(1, dt * 8);
      cyl.rotation.z = tilt;
      if (go && tilt > 0.9) {
        left = Math.max(0, left - dt / 2);
        p.cwater.scale.y = lvl0 * left;
        stream(lipX(tilt), lipY(tilt), 0.3, bowlZ);
        S.paste.kick(0, 0, 0.9);
        if (!snd && S.alive()) snd = loop('pour', { volume: 0.5 });
      } else {
        p.flow.hide();
        if (snd) { snd.stop(); snd = null; }
      }
      S.paint({ vol: 0.5 * (1 - left), cons: 0, gloss: 1, tint: 0 });
    }, (x) => x);
  }
  if (snd) snd.stop();
  p.flow.hide();
  cyl.rotation.z = 1.3;
}
