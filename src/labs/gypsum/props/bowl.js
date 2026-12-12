import { Group, Mesh, LatheGeometry, Vector2, SplineCurve, SphereGeometry, CylinderGeometry, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';

// Flexible rubber mixing bowl: flared wall, thick rolled rim, slight wobble. Returns the handles actions.js animates.
export function buildBowl(T, mat) {
  const v = (arr) => arr.map(([x, y]) => new Vector2(x, y));
  const outer = new SplineCurve(v([[0.0, 0.0], [0.5, 0.0], [0.62, 0.02], [0.82, 0.075], [1.1, 0.28], [1.4, 0.6], [1.62, 0.95], [1.745, 1.14]])).getPoints(26);
  const rim = [];
  for (let i = 1; i < 11; i++) { const a = (i / 11) * Math.PI; rim.push(new Vector2(1.655 + Math.cos(a) * 0.095, 1.17 + Math.sin(a) * 0.1)); }
  const inner = new SplineCurve(v([[1.56, 1.16], [1.5, 0.98], [1.28, 0.66], [0.96, 0.35], [0.72, 0.2], [0.5, 0.166], [0.0, 0.16]])).getPoints(22);
  const geo = T(new LatheGeometry([...outer, ...rim, ...inner], 72));
  // Gentle hand-made wobble: the wall bulges a little more towards the rim.
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i), th = Math.atan2(z, x);
    const k = 1 + 0.022 * Math.min(1, y / 1.2) * (0.6 * Math.sin(3 * th + 0.6) + 0.4 * Math.sin(5 * th + 2));
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  const bowlMesh = new Mesh(geo, mat.rubber);
  bowlMesh.scale.setScalar(0.52);
  const bowl = new Group();
  bowl.add(bowlMesh);
  bowl.position.set(-0.95, 0, 0.35);

  // Liquid / mix inside the bowl: a hemisphere cap with low-frequency lumps so rotating it reads as swirling.
  const capGeo = T(new SphereGeometry(0.5, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2));
  const cp = capGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), z = cp.getZ(i), y = cp.getY(i);
    if (y > 0.01) cp.setY(i, y + 0.035 * Math.sin(x * 9 + z * 5) * Math.cos(z * 8 - x * 3));
  }
  capGeo.computeVertexNormals();
  const liquid = new Mesh(capGeo, mat.mix);
  liquid.position.y = 0.12;
  liquid.castShadow = false; liquid.receiveShadow = true;
  liquid.scale.set(0.9, 0.01, 0.9);
  bowl.add(liquid);

  // Dry powder heap (grainy: vertex noise plus the plaster normal map).
  const pileGeo = T(new SphereGeometry(0.36, 64, 28, 0, Math.PI * 2, 0, Math.PI / 2));
  // Heap shape: steep peak with a slumped, lumpy skirt, then fine grain on top.
  const pp = pileGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) {
    const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), r = Math.hypot(x, z) / 0.36;
    const lump = 1 + 0.12 * Math.sin(Math.atan2(z, x) * 5 + r * 6) * r;
    pp.setXYZ(i, x * lump, y * (1.1 + 0.9 * (1 - r)), z * lump);
  }
  grain(pileGeo, 0.02);
  const pile = new Mesh(pileGeo, mat.powder);
  pile.position.y = 0.2; pile.scale.set(1, 0.001, 1);
  bowl.add(pile);

  // Vacuum lid and hose (shown for vacuum mixing).
  const lid = new Group();
  const dome = new Mesh(T(new SphereGeometry(0.62, 40, 18, 0, Math.PI * 2, 0, Math.PI / 2)), mat.lid);
  dome.scale.y = 0.75;
  const collar = new Mesh(T(new TorusGeometry(0.62, 0.03, 10, 48)), mat.dark);
  collar.rotation.x = Math.PI / 2;
  const knob = new Mesh(T(new CylinderGeometry(0.07, 0.09, 0.14, 20)), mat.dark);
  knob.position.y = 0.5;
  const hose = new Mesh(T(new TubeGeometry(new CatmullRomCurve3([new Vector3(0.08, 0.5, 0), new Vector3(0.3, 0.62, 0), new Vector3(0.6, 0.5, 0), new Vector3(0.78, 0.2, 0)]), 20, 0.035, 8)), mat.cord);
  lid.add(dome, collar, knob, hose);
  lid.position.y = 0.72; lid.visible = false;
  bowl.add(lid);

  // Steam puffs (boiling water case).
  const steam = new Group();
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const m = new Mesh(T(new SphereGeometry(0.1, 12, 10)), mat.steam);
    puffs.push(m); steam.add(m);
  }
  steam.position.set(0, 0.5, 0); steam.visible = false;
  bowl.add(steam);
  return { bowl, bowlMesh, liquid, pile, lid, steam, puffs };
}

// Deterministic fine noise on the upper face of a heap so it reads as grainy powder instead of a smooth dome.
export function grain(geo, amp) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < 0.005) continue;
    const n = Math.sin(x * 61.3 + z * 17.1) * Math.cos(z * 53.7 - y * 23.9) + 0.5 * Math.sin(x * 127 + y * 91 + z * 37);
    p.setY(i, y + amp * n);
  }
  geo.computeVertexNormals();
}
