import { InstancedMesh, SphereGeometry, Object3D } from 'three';
import { makeMaterials, applyTextures } from './props/materials.js';
import { buildBowl } from './props/bowl.js';
import { buildSpatula, buildScoop } from './props/tools.js';
import { buildCylinder } from './props/cylinder.js';
import { buildPowder } from './props/powder.js';
import { buildVibrator } from './props/vibrator.js';
import { buildTray } from './props/tray.js';
import { createPops } from './bubbles.js';
import { buildBench } from './props/bench.js';

// Builds the lab bench props. Returns the groups and materials the actions animate (handle names are used by actions.js).
// Units are roughly decimetres: the bowl is about 1.7 wide, the cylinder 1.8 tall. Each prop lives in src/labs/gypsum/props/.
export function buildProps(track) {
  const T = (o) => track(o);
  const mat = makeMaterials(T);
  const shadowed = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

  const { bowl, liquid, pile, lid, steam, puffs } = buildBowl(T, mat);
  const spatula = buildSpatula(T, mat);
  spatula.position.set(-0.2, 0.28, 1.35);
  spatula.rotation.set(0.1, 0.4, -1.1);
  const { cyl, tube, cwater, stream, cylHome } = buildCylinder(T, mat);
  const { jar, jmound, extras } = buildPowder(T, mat);
  const { scoop, sheap } = buildScoop(T, mat);
  scoop.position.set(0.15, 0.2, -0.45);
  scoop.rotation.y = 0.5;
  const scoopHome = { pos: scoop.position.clone(), rot: scoop.rotation.clone() };
  const vib = buildVibrator(T, mat);
  const { tray, fill, smear } = buildTray(T, mat);
  vib.add(tray);

  // Bubbles on the poured surface (instanced).
  const bubbles = new InstancedMesh(T(new SphereGeometry(0.028, 10, 8)), mat.bubble, 48);
  bubbles.count = 0;
  bubbles.position.set(tray.position.x, 0, tray.position.z);
  vib.add(bubbles);
  const pops = createPops(T, mat, vib, bubbles.position);

  const bench = buildBench(T, mat);
  bench.addBlob(bowl, 2.2, 2.2, 0.9, { y: 0 });
  bench.addBlob(cyl, 1.2, 1.2, 0.85, { y: cylHome.y });
  bench.addBlob(vib, 2.5, 2.1, 0.9).oz = -0.05;
  bench.addBlob(jar, 1.5, 1.5, 0.85, { y: 0.4 });
  for (const t of extras.children) bench.addBlob(t, 1.1, 1.1, 0.75, { y: t.position.y });
  bench.addBlob(scoop, 0.8, 0.6, 0.4, { y: 0.2 });

  for (const o of [bowl, spatula, cyl, jar, scoop, vib, extras, bench.towel]) shadowed(o);
  liquid.castShadow = false;
  return {
    mat, ground: bench.ground, wall: bench.wall, towel: bench.towel, blobs: bench.blobs, updateBlobs: bench.updateBlobs, extras,
    bowl, liquid, pile, lid, spatula, cyl, cwater, tube, stream, cylHome, jar, jmound, scoop, sheap, scoopHome,
    vib, tray, fill, smear, bubbles, pops, steam, puffs, dummy: new Object3D(),
    applyTextures: (tex) => applyTextures(mat, tex),
  };
}
