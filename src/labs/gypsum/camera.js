import { Vector3, Spherical } from 'three';
import { easeInOut, lerp } from './anim.js';

// Per-step camera poses. target is the look-at point, zoom scales the fitted distance, az/polar are in radians.
// Every move is an eased tween (0.6 to 0.9 s, shortened when the user prefers reduced motion), never a cut.
export const POSES = {
  home: { target: [-0.2, 0.45, 0.15], zoom: 1, az: 0, polar: 0.9 },
  water: { target: [-1.3, 0.7, 0.2], zoom: 0.78, az: 0.18, polar: 1.02 },
  powder: { target: [-0.1, 0.5, 0.0], zoom: 0.8, az: -0.15, polar: 0.98 },
  mix: { target: [-0.95, 0.35, 0.35], zoom: 0.6, az: 0, polar: 0.72 },
  pour: { target: [0.55, 0.45, 0.6], zoom: 0.72, az: 0.25, polar: 0.95 },
  set: { target: [1.15, 0.45, 0.75], zoom: 0.55, az: 0.1, polar: 0.82 },
};

// ctx: { camera, controls, tweens, getZoom, setZoom, fit }
export function createRig(ctx) {
  const { camera, controls, tweens } = ctx;
  const sph = new Spherical(), off = new Vector3();
  const read = () => { off.copy(camera.position).sub(controls.target); sph.setFromVector3(off); return { az: sph.theta, polar: sph.phi }; };
  const to = (pose, dur = 0.8) => {
    const P = typeof pose === 'string' ? POSES[pose] : pose;
    if (!P) return Promise.resolve();
    const t0 = controls.target.clone(), t1 = new Vector3(...P.target), z0 = ctx.getZoom(), cur = read();
    const az1 = P.az ?? cur.az, pl1 = P.polar ?? cur.polar;
    return tweens.run(dur, (k) => {
      controls.target.lerpVectors(t0, t1, k);
      ctx.setZoom(lerp(z0, P.zoom, k));
      sph.set(1, lerp(cur.polar, pl1, k), lerp(cur.az, az1, k));
      camera.position.copy(controls.target).addScaledVector(off.setFromSpherical(sph), 1);
      ctx.fit();
    }, easeInOut);
  };
  return { to };
}
