import { Group, Mesh, Shape, Path, ExtrudeGeometry, CircleGeometry, InstancedMesh, Object3D, Quaternion, Vector3, Matrix4 } from 'three';
import { archShape, pathAt, socketHoles, teethGeometry } from './arch.js';

// Open-ended U wall of a stock tray (no wall at the back of the arch). A = outer half width, t = wall thickness.
function uRing(t) {
  const A = 0.62, B = 0.5, C = 0.18, sh = new Shape();
  sh.moveTo(-A, -C); sh.lineTo(-A, 0);
  sh.absellipse(0, 0, A, B, Math.PI, 0, true);
  sh.lineTo(A, -C); sh.lineTo(A - t, -C); sh.lineTo(A - t, 0);
  sh.absellipse(0, 0, A - t, B - t, 0, Math.PI, false);
  sh.lineTo(-A + t, -C); sh.lineTo(-A, -C);
  return sh;
}

// Upper impression tray (perforated stainless) holding an alginate impression with 14 tooth sockets.
// Also builds the poured cast (`fill`): arch slab with 14 stone teeth, grown by scale.z in actions.js.
// Tray-local axes: x across, y towards the apex of the arch, z up (the group is laid flat by rotation.x).
export function buildTray(T, mat) {
  const ex = (shape, depth, o = {}) => T(new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 28, ...o }));
  const floor = new Mesh(ex(archShape(1), 0.03), mat.trayMetal);
  const wall = new Mesh(ex(uRing(0.045), 0.2, { bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }), mat.trayMetal);
  const deep = new Mesh(ex(archShape(0.92), 0.05), mat.alginateDeep);
  deep.position.z = 0.03;
  const top = new Mesh(ex(socketHoles(archShape(0.92)), 0.06), mat.alginate);
  top.position.z = 0.08;

  // Handle at the open end, with a slot.
  const hs = new Shape();
  hs.moveTo(-0.06, -0.14); hs.lineTo(-0.06, -0.44); hs.absarc(0, -0.44, 0.06, Math.PI, Math.PI * 2, false); hs.lineTo(0.06, -0.14); hs.lineTo(-0.06, -0.14);
  const slot = new Path(); slot.absellipse(0, -0.4, 0.028, 0.05, 0, Math.PI * 2, false, 0);
  hs.holes.push(slot);
  const handle = new Mesh(ex(hs, 0.03, { bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.004, bevelSegments: 2 }), mat.trayMetal);

  // Perforations on the outer wall: dark discs in two rows.
  const holeGeo = T(new CircleGeometry(0.02, 12));
  const spots = [...pathAt(0.625, 0.505, -0.12, 26, 0.5).map((p) => ({ ...p, z: 0.075 })), ...pathAt(0.625, 0.505, -0.12, 26, 0).map((p) => ({ ...p, z: 0.15 }))];
  const holes = new InstancedMesh(holeGeo, mat.hole, spots.length);
  const o = new Object3D(), up = new Vector3(0, 0, 1), n = new Vector3(), q = new Quaternion(), mm = new Matrix4();
  spots.forEach((s, i) => {
    n.set(-Math.sin(s.ang), Math.cos(s.ang), 0);
    q.setFromUnitVectors(up, n);
    o.position.set(s.x + n.x * 0.0035, s.y + n.y * 0.0035, s.z);
    o.quaternion.copy(q);
    o.updateMatrix();
    holes.setMatrixAt(i, mm.copy(o.matrix));
  });

  // Saliva smear film on the alginate surface (shown by actions.setTray).
  const smear = new Mesh(ex(archShape(0.85), 0.006), mat.smear);
  smear.position.z = 0.144; smear.visible = false;

  const tray = new Group();
  tray.add(floor, wall, deep, top, handle, holes, smear);
  tray.rotation.x = -Math.PI / 2;
  tray.position.set(0, 0.35, 0.05);

  // The poured cast: stone slab plus 14 teeth. Scaled in z while pouring (z=0.04 is its base).
  const fill = new Mesh(ex(archShape(0.92), 0.17), mat.stone);
  const teeth = new Mesh(T(teethGeometry(0.17)), mat.stone);
  fill.add(teeth);
  fill.position.z = 0.04; fill.scale.z = 0.001; fill.visible = false;
  tray.add(fill);
  return { tray, fill, smear };
}
