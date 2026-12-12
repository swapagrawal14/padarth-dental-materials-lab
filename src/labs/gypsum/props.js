import {
  Group, Mesh, LatheGeometry, Vector2, MeshStandardMaterial, MeshPhysicalMaterial, CylinderGeometry, SphereGeometry, BoxGeometry,
  Shape, Path, ExtrudeGeometry, InstancedMesh, Object3D, DoubleSide, TorusGeometry, PlaneGeometry, ShadowMaterial,
} from 'three';

// Builds the lab bench props. Returns the groups and materials the actions animate.
// Units are roughly decimetres: the bowl is about 1.7 wide, the cylinder 1.8 tall.
export function buildProps(track) {
  const T = (o) => track(o);
  const M = (c, o = {}) => T(new MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0, ...o }));
  const shadowed = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  const mat = {
    rubber: T(new MeshPhysicalMaterial({ color: 0x1f7a80, roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5, sheenColor: 0x7fc4c8, side: DoubleSide })),
    steel: M(0xc9ced0, { roughness: 0.28, metalness: 0.95 }),
    handle: M(0xb4472c, { roughness: 0.5, metalness: 0.05 }),
    glass: T(new MeshPhysicalMaterial({ color: 0xdff2f2, roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, depthWrite: false, side: DoubleSide })),
    water: T(new MeshPhysicalMaterial({ color: 0x6fb4d6, roughness: 0.05, transparent: true, opacity: 0.8, clearcoat: 1 })),
    powder: M(0xfbf9f2, { roughness: 0.97 }),
    jar: M(0x3f6e78, { roughness: 0.5 }),
    tray: T(new MeshPhysicalMaterial({ color: 0xe58f9a, roughness: 0.4, clearcoat: 0.5 })),
    vib: M(0xf0efe9, { roughness: 0.45 }),
    dark: M(0x2c3a3e, { roughness: 0.55 }),
    dial: M(0xe07a5f, { roughness: 0.4 }),
    smear: T(new MeshStandardMaterial({ color: 0xd9b55c, roughness: 0.3, transparent: true, opacity: 0.75 })),
    lid: T(new MeshPhysicalMaterial({ color: 0xe7f4f4, roughness: 0.08, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false })),
    bubble: T(new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 })),
    steam: T(new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 1, depthWrite: false })),
    // The mix: updated live from mixState (consistency, gloss, heat).
    mix: T(new MeshPhysicalMaterial({ color: 0xe9e6dc, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.1, emissive: 0xff7a30, emissiveIntensity: 0 })),
  };

  // Table (shadow catcher only; the page background shows through).
  const ground = new Mesh(T(new PlaneGeometry(16, 12)), T(new ShadowMaterial({ opacity: 0.16 })));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;

  // Rubber bowl, lathed. Scale 0.5 of the hero bowl.
  const prof = [[0, 0], [0.55, 0], [0.8, 0.06], [1.35, 0.55], [1.7, 1.15], [1.74, 1.22], [1.68, 1.24], [1.62, 1.16], [1.28, 0.68], [0.78, 0.2], [0, 0.16]].map(([x, y]) => new Vector2(x, y));
  const bowlMesh = new Mesh(T(new LatheGeometry(prof, 56)), mat.rubber);
  bowlMesh.scale.setScalar(0.52);
  const bowl = new Group();
  bowl.add(bowlMesh);
  bowl.position.set(-0.95, 0, 0.35);

  // Liquid / mix inside the bowl: a hemisphere cap with low-frequency lumps so rotating it reads as swirling.
  const capGeo = T(new SphereGeometry(0.5, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2));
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

  const pile = new Mesh(T(new SphereGeometry(0.34, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), mat.powder);
  pile.position.y = 0.2; pile.scale.set(1, 0.001, 1);
  bowl.add(pile);

  // Vacuum lid and hose (shown for vacuum mixing).
  const lid = new Group();
  const dome = new Mesh(T(new SphereGeometry(0.62, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2)), mat.lid);
  dome.scale.y = 0.75;
  const knob = new Mesh(T(new CylinderGeometry(0.07, 0.09, 0.14, 16)), mat.dark);
  knob.position.y = 0.5;
  const hose = new Mesh(T(new TorusGeometry(0.45, 0.04, 8, 24, Math.PI)), mat.dark);
  hose.position.set(0.45, 0.4, 0); hose.rotation.set(0, 0, 0.1);
  lid.add(dome, knob, hose);
  lid.position.y = 0.72; lid.visible = false;
  bowl.add(lid);

  // Spatula.
  const spatula = new Group();
  const sh = new Mesh(T(new CylinderGeometry(0.05, 0.06, 0.8, 16)), mat.handle); sh.position.y = 0.4;
  const sc = new Mesh(T(new CylinderGeometry(0.06, 0.06, 0.1, 16)), mat.steel); sc.position.y = -0.03;
  const sb = new Mesh(T(new SphereGeometry(0.18, 20, 12)), mat.steel); sb.scale.set(0.5, 1.45, 0.12); sb.position.y = -0.28;
  spatula.add(sh, sc, sb);
  spatula.position.set(-0.2, 0.28, 1.35);
  spatula.rotation.set(0.1, 0.4, -1.1);

  // Measuring cylinder with water. Group origin at the centre so it can tilt around its middle.
  const cyl = new Group();
  const tube = new Mesh(T(new CylinderGeometry(0.26, 0.26, 1.8, 28, 1, true)), mat.glass);
  const cbase = new Mesh(T(new CylinderGeometry(0.4, 0.44, 0.1, 28)), mat.glass);
  cbase.position.y = -0.9;
  const waterGeo = T(new CylinderGeometry(0.235, 0.235, 1, 28)); waterGeo.translate(0, 0.5, 0);
  const cwater = new Mesh(waterGeo, mat.water);
  cwater.position.y = -0.88;
  cyl.add(tube, cbase, cwater);
  for (let i = 1; i <= 6; i++) {
    const tick = new Mesh(T(new BoxGeometry(i % 2 ? 0.1 : 0.17, 0.012, 0.012)), mat.dark);
    tick.position.set(0.26, -0.9 + i * 0.27, 0);
    cyl.add(tick);
  }
  const stream = new Mesh(T(new CylinderGeometry(0.03, 0.03, 1, 8)), mat.water);
  stream.visible = false;
  cyl.position.set(-1.9, 0.95, -0.85);
  const cylHome = cyl.position.clone();

  // Powder jar and scoop.
  const jar = new Group();
  const jb = new Mesh(T(new CylinderGeometry(0.5, 0.52, 0.8, 32, 1, true)), mat.jar);
  const jfloor = new Mesh(T(new CylinderGeometry(0.5, 0.5, 0.04, 32)), mat.jar); jfloor.position.y = -0.38;
  const jmound = new Mesh(T(new SphereGeometry(0.48, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2)), mat.powder);
  jmound.position.y = 0.2; jmound.scale.y = 0.45;
  jar.add(jb, jfloor, jmound);
  jar.position.set(1.0, 0.4, -0.95);

  const scoop = new Group();
  const sbowl = new Mesh(T(new SphereGeometry(0.22, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)), mat.steel);
  const sheap = new Mesh(T(new SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), mat.powder);
  sheap.scale.y = 0.7;
  const shandle = new Mesh(T(new CylinderGeometry(0.035, 0.04, 0.7, 12)), mat.handle);
  shandle.rotation.z = Math.PI / 2; shandle.position.x = 0.45; shandle.position.y = 0.06;
  scoop.add(sbowl, sheap, shandle);
  scoop.position.set(0.15, 0.2, -0.45);
  scoop.rotation.y = 0.5;
  const scoopHome = { pos: scoop.position.clone(), rot: scoop.rotation.clone() };

  // Vibrator pad with a dial and the arch-shaped impression tray on top.
  const vib = new Group();
  const vbase = new Mesh(T(new BoxGeometry(1.7, 0.3, 1.4)), mat.vib);
  vbase.position.y = 0.15;
  const vplate = new Mesh(T(new BoxGeometry(1.5, 0.05, 1.2)), mat.steel);
  vplate.position.y = 0.325;
  const vdial = new Mesh(T(new CylinderGeometry(0.1, 0.1, 0.06, 20)), mat.dial);
  vdial.position.set(0.6, 0.31, 0.72); vdial.rotation.x = Math.PI / 2;
  vib.add(vbase, vplate, vdial);
  vib.position.set(1.15, 0, 0.75);
  shadowed(vib);

  const arch = (s) => {
    const sh = new Shape();
    const a = 0.62 * s, b = 0.5 * s, c = 0.18 * s;
    sh.moveTo(-a, -c);
    sh.lineTo(-a, 0);
    sh.absellipse(0, 0, a, b, Math.PI, 0, true);
    sh.lineTo(a, -c);
    sh.lineTo(-a, -c);
    return sh;
  };
  const trayGroup = new Group();
  const ring = arch(1); ring.holes.push(new Path(arch(0.82).getPoints(18)));
  const rimMesh = new Mesh(T(new ExtrudeGeometry(ring, { depth: 0.2, bevelEnabled: false, curveSegments: 18 })), mat.tray);
  const floorMesh = new Mesh(T(new ExtrudeGeometry(arch(1), { depth: 0.04, bevelEnabled: false, curveSegments: 18 })), mat.tray);
  const fillGeo = T(new ExtrudeGeometry(arch(0.82), { depth: 0.17, bevelEnabled: false, curveSegments: 18 }));
  const fill = new Mesh(fillGeo, mat.mix);
  fill.position.z = 0.04; fill.scale.z = 0.001;
  const smear = new Mesh(T(new ExtrudeGeometry(arch(0.8), { depth: 0.01, bevelEnabled: false, curveSegments: 18 })), mat.smear);
  smear.position.z = 0.042; smear.visible = false;
  trayGroup.add(rimMesh, floorMesh, fill, smear);
  trayGroup.rotation.x = -Math.PI / 2;
  trayGroup.position.set(0, 0.35, 0.05);
  shadowed(trayGroup);
  vib.add(trayGroup);

  // Bubbles on the poured surface (instanced) and steam puffs.
  const bubbles = new InstancedMesh(T(new SphereGeometry(0.028, 8, 6)), mat.bubble, 48);
  bubbles.count = 0;
  bubbles.position.set(trayGroup.position.x, 0, trayGroup.position.z);
  vib.add(bubbles);
  const steam = new Group();
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const p = new Mesh(T(new SphereGeometry(0.1, 10, 8)), mat.steam);
    puffs.push(p); steam.add(p);
  }
  steam.position.set(0, 0.5, 0); steam.visible = false;
  bowl.add(steam);

  for (const o of [bowlMesh, spatula, cyl, jar, scoop]) shadowed(o);
  return {
    mat, ground, bowl, liquid, pile, lid, spatula, cyl, cwater, tube, stream, cylHome, jar, jmound, scoop, sheap, scoopHome,
    vib, tray: trayGroup, fill, smear, bubbles, steam, puffs, dummy: new Object3D(),
  };
}
