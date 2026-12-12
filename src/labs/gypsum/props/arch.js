import { Shape, Path, LatheGeometry, Vector2, Matrix4, Vector3, Quaternion, Euler } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Upper arch outline in tray-local XY: a half ellipse with short straight sides, open towards -y.
export function archShape(s) {
  const sh = new Shape();
  const a = 0.62 * s, b = 0.5 * s, c = 0.18 * s;
  sh.moveTo(-a, -c);
  sh.lineTo(-a, 0);
  sh.absellipse(0, 0, a, b, Math.PI, 0, true);
  sh.lineTo(a, -c);
  sh.lineTo(-a, -c);
  return sh;
}

// Points along a path (straight side, half ellipse, straight side) at equal arc length, with tangent angle.
export function pathAt(a, b, y0, n, offset = 0.5) {
  const pts = [];
  pts.push([-a, y0]);
  for (let i = 1; i <= 90; i++) { const t = Math.PI - (i / 90) * Math.PI; pts.push([a * Math.cos(t), b * Math.sin(t)]); }
  pts.push([a, y0]);
  const seg = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = seg[seg.length - 1], out = [];
  for (let k = 0; k < n; k++) {
    const d = ((k + offset) / n) * L;
    let i = 1; while (i < seg.length - 1 && seg[i] < d) i++;
    const f = (d - seg[i - 1]) / (seg[i] - seg[i - 1] || 1);
    const [x0, yy0] = pts[i - 1], [x1, yy1] = pts[i];
    out.push({ x: x0 + (x1 - x0) * f, y: yy0 + (yy1 - yy0) * f, ang: Math.atan2(yy1 - yy0, x1 - x0) });
  }
  return out;
}

// 14 teeth of the upper arch, left to right: M2 M1 PM2 PM1 C I2 I1 | I1 I2 C PM1 PM2 M1 M2.
// w = mesio-distal width, d = bucco-lingual depth, h = crown height, kind picks the crown profile.
const HALF = [
  { w: 0.095, d: 0.11, h: 0.075, kind: 'molar' }, { w: 0.105, d: 0.115, h: 0.08, kind: 'molar' },
  { w: 0.07, d: 0.085, h: 0.085, kind: 'pm' }, { w: 0.07, d: 0.09, h: 0.09, kind: 'pm' },
  { w: 0.07, d: 0.085, h: 0.115, kind: 'canine' }, { w: 0.06, d: 0.06, h: 0.1, kind: 'incisor' }, { w: 0.078, d: 0.066, h: 0.105, kind: 'incisor' },
];
export const TEETH = [...HALF, ...HALF.slice().reverse()];
export const teethFrame = () => pathAt(0.44, 0.34, -0.1, 14).map((p, i) => ({ ...p, ...TEETH[i], w: TEETH[i].w * 1.05, d: TEETH[i].d * 1.05, h: TEETH[i].h * 1.45 }));

// Hole outlines (tooth sockets) for an extruded alginate layer.
export function socketHoles(shape) {
  for (const t of teethFrame()) {
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const x = Math.cos(a) * t.w * 0.5, y = Math.sin(a) * t.d * 0.5;
      pts.push(new Vector2(t.x + x * Math.cos(t.ang) - y * Math.sin(t.ang), t.y + x * Math.sin(t.ang) + y * Math.cos(t.ang)));
    }
    shape.holes.push(new Path(pts));
  }
  return shape;
}

const PROFILES = {
  molar: [[0, 0.9], [0.55, 0.92], [0.9, 0.8], [1, 0.5], [0.95, 0], [0, -0.05]],
  pm: [[0, 1], [0.35, 0.96], [0.8, 0.8], [1, 0.45], [0.95, 0], [0, -0.05]],
  canine: [[0, 1], [0.2, 0.88], [0.6, 0.6], [0.95, 0.3], [0.95, 0], [0, -0.05]],
  incisor: [[0, 0.92], [0.5, 0.95], [0.9, 0.9], [1, 0.5], [0.95, 0], [0, -0.05]],
};

// All 14 teeth (cast positives) merged into one geometry, standing on z = zBase in tray-local space.
export function teethGeometry(zBase) {
  const geos = [];
  const m = new Matrix4(), q = new Quaternion(), pos = new Vector3(), sc = new Vector3();
  for (const t of teethFrame()) {
    const g = new LatheGeometry(PROFILES[t.kind].slice().reverse().map(([x, y]) => new Vector2(x, y)), 14);
    q.setFromEuler(new Euler(Math.PI / 2, 0, 0));
    const rz = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), t.ang);
    q.premultiply(rz);
    pos.set(t.x, t.y, zBase);
    sc.set(t.w / 2, t.h, t.d / 2);
    m.compose(pos, q, sc);
    g.applyMatrix4(m);
    geos.push(g);
  }
  return mergeGeometries(geos);
}
