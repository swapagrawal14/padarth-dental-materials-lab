import { Group, Mesh, Shape, ExtrudeGeometry, LatheGeometry, Vector2, SphereGeometry, CylinderGeometry } from 'three';
import { grain } from './bowl.js';

// Plaster spatula: flexible stainless blade with a rounded end, ferrule and a turned wooden handle.
// Origin is the ferrule; handle goes up (+y), blade down (-y), about 0.58 long.
export function buildSpatula(T, mat) {
  const s = new Shape();
  s.moveTo(-0.032, -0.05);
  s.bezierCurveTo(-0.05, -0.12, -0.1, -0.2, -0.108, -0.3);
  s.lineTo(-0.108, -0.44);
  s.bezierCurveTo(-0.108, -0.54, -0.06, -0.585, 0, -0.585);
  s.bezierCurveTo(0.06, -0.585, 0.108, -0.54, 0.108, -0.44);
  s.lineTo(0.108, -0.3);
  s.bezierCurveTo(0.1, -0.2, 0.05, -0.12, 0.032, -0.05);
  s.lineTo(-0.032, -0.05);
  const bg = T(new ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 3, curveSegments: 24 }));
  bg.translate(0, 0, -0.006);
  const bp = bg.attributes.position;
  for (let i = 0; i < bp.count; i++) { const y = bp.getY(i); bp.setZ(i, bp.getZ(i) + 0.14 * y * y); }  // slight flex curve
  bg.computeVertexNormals();
  const blade = new Mesh(bg, mat.steel);
  // Shank from the blade into the ferrule.
  const shank = new Mesh(T(new CylinderGeometry(0.012, 0.016, 0.1, 12)), mat.steel);
  shank.position.y = -0.0;
  const ferrule = new Mesh(T(new LatheGeometry([[0.0, 0], [0.032, 0], [0.036, 0.01], [0.034, 0.12], [0.038, 0.125], [0.0, 0.125]].map(([x, y]) => new Vector2(x, y)), 24)), mat.steel);
  const hp = [[0, 0.125], [0.036, 0.125], [0.042, 0.2], [0.05, 0.38], [0.054, 0.5], [0.05, 0.62], [0.04, 0.74], [0.026, 0.8], [0.0, 0.815]].map(([x, y]) => new Vector2(x, y));
  const handle = new Mesh(T(new LatheGeometry(hp, 32)), mat.wood);
  const sp = new Group();
  sp.add(blade, shank, ferrule, handle);
  return sp;
}

// Powder scoop: white plastic cup with a rim and a flat handle. Origin at the cup centre (rim plane), handle towards +x.
export function buildScoop(T, mat) {
  const cup = new Mesh(T(new LatheGeometry([[0, -0.22], [0.1, -0.205], [0.18, -0.15], [0.225, -0.06], [0.235, 0.0], [0.222, 0.01], [0.205, -0.0], [0.195, -0.06], [0.14, -0.15], [0.07, -0.19], [0, -0.2]].map(([x, y]) => new Vector2(x, y)), 36)), mat.scoopPlastic);
  const hs = new Shape();
  hs.moveTo(0, -0.03); hs.lineTo(0.5, -0.04); hs.bezierCurveTo(0.56, -0.04, 0.58, 0.04, 0.5, 0.04); hs.lineTo(0, 0.03); hs.lineTo(0, -0.03);
  const hg = T(new ExtrudeGeometry(hs, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 12 }));
  hg.rotateX(-Math.PI / 2);   // lie flat: extrusion goes up
  const handle = new Mesh(hg, mat.scoopPlastic);
  handle.position.set(0.2, -0.015, 0);
  const sheapGeo = T(new SphereGeometry(0.2, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2));
  grain(sheapGeo, 0.008);
  const sheap = new Mesh(sheapGeo, mat.powder);
  sheap.scale.y = 0.7; sheap.position.y = -0.01;
  const scoop = new Group();
  scoop.add(cup, handle, sheap);
  return { scoop, sheap };
}
