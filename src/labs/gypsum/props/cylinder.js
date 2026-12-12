import { Group, Mesh, LatheGeometry, CylinderGeometry, Vector2 } from 'three';
import { rulerTexture } from './canvas.js';

const R = 0.26;           // outer radius of the tube
const Y0 = -0.95, Y1 = 0.9;
const WATER_Y0 = -0.88;   // water floor (group-local); actions.js scales cwater.y up to 1.7 = 60 ml

// Glass measuring cylinder: lathe with a flared foot, thick wall and rolled lip; printed ml scale; real water with a meniscus.
export function buildCylinder(T, mat) {
  const v = (a) => a.map(([x, y]) => new Vector2(x, y));
  const glassGeo = T(new LatheGeometry(v([
    [0, Y0], [0.34, Y0], [0.43, Y0 + 0.012], [0.445, Y0 + 0.04], [0.42, Y0 + 0.075], [0.33, Y0 + 0.1], [0.28, Y0 + 0.14], [R, Y0 + 0.2],
    [R, Y1 - 0.02], [R + 0.022, Y1 - 0.012], [R + 0.026, Y1 + 0.004], [R + 0.012, Y1 + 0.012], [R - 0.012, Y1 + 0.008],
    [R - 0.026, Y1 - 0.02], [R - 0.026, WATER_Y0 + 0.03], [R - 0.02, WATER_Y0 + 0.005], [0, WATER_Y0],
  ]), 48));
  const tube = new Mesh(glassGeo, mat.glass);

  // Printed scale on the front of the tube.
  const perMl = 1.7 / 60;
  const marks = T(rulerTexture({ yBottom: Y0, yTop: Y1, yZero: WATER_Y0, perMl }));
  mat.marks.map = marks;
  const scale = new Mesh(T(new CylinderGeometry(R + 0.004, R + 0.004, Y1 - Y0, 40, 1, true, -0.75, 1.0)), mat.marks);
  scale.position.y = (Y0 + Y1) / 2;

  // Water: unit-height lathe (scaled in y by actions.js). The top has a concave meniscus that climbs the glass.
  const W = R - 0.026 - 0.004, m = 0.012;
  const waterGeo = T(new LatheGeometry(v([[0, 0], [W, 0], [W, 1], [W - 0.008, 1 - m * 0.4], [W * 0.8, 1 - m * 0.9], [W * 0.5, 1 - m * 1.2], [0, 1 - m * 1.3]]), 40));
  const cwater = new Mesh(waterGeo, mat.water);
  cwater.position.y = WATER_Y0;
  cwater.renderOrder = 2;

  const cyl = new Group();
  cyl.add(tube, scale, cwater);
  cyl.position.set(-1.9, 0.95, -0.85);
  const stream = new Mesh(T(new CylinderGeometry(0.03, 0.03, 1, 12)), mat.water);
  stream.visible = false;
  return { cyl, tube, cwater, stream, cylHome: cyl.position.clone() };
}
