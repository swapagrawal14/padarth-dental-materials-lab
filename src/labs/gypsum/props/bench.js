import { Group, Mesh, PlaneGeometry, MeshBasicMaterial } from 'three';
import { blobTexture, wallTexture } from './canvas.js';

// Bench top (laminate), folded lab towel, blurred lab wall with a window, and contact-shadow blobs.
export function buildBench(T, mat) {
  const ground = new Mesh(T(new PlaneGeometry(26, 9)), mat.bench);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 0.9);
  ground.receiveShadow = true;

  // Wall behind the bench: a soft photo-like backdrop that stays out of focus.
  const wall = new Mesh(T(new PlaneGeometry(30, 14)), T(new MeshBasicMaterial({ map: T(wallTexture()), color: 0xd8d8d8 })));
  wall.position.set(0, 5.2, -3.6);

  // Towel: a plane with soft folds and a thick rolled edge.
  const W = 1.3, D = 0.85;
  const tg = T(new PlaneGeometry(W, D, 80, 50));
  const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), y = tp.getY(i);
    const ex = 1 - Math.pow(Math.abs(x) / (W / 2), 6), ey = 1 - Math.pow(Math.abs(y) / (D / 2), 6);
    const edge = Math.max(0, Math.min(ex, ey));
    const h = 0.05 * Math.pow(edge, 0.35) + 0.03 * Math.sin(x * 9 + y * 3) * edge + 0.015 * Math.sin(y * 15 - x * 4) * edge + (x > 0.1 && y > -0.1 ? 0.05 * edge : 0);
    tp.setZ(i, h);
  }
  tg.computeVertexNormals();
  const towel = new Mesh(tg, mat.towel);
  towel.rotation.x = -Math.PI / 2; towel.rotation.z = -0.35;
  towel.position.set(-2.0, 0.003, 1.2);
  towel.castShadow = true; towel.receiveShadow = true;

  // Contact shadows: soft blobs that follow the prop's footprint and fade with height.
  const blobMat = T(new MeshBasicMaterial({ map: T(blobTexture()), transparent: true, depthWrite: false, opacity: 1, toneMapped: false }));
  const blobs = new Group();
  const list = [];
  const addBlob = (obj, w, d, base, home = null) => {
    const m = new Mesh(T(new PlaneGeometry(w, d)), blobMat.clone());
    T(m.material);
    m.rotation.x = -Math.PI / 2; m.renderOrder = 1;
    blobs.add(m);
    list.push({ m, obj, base, home, ox: 0, oz: 0 });
    return m;
  };
  const update = () => {
    for (const b of list) {
      const o = b.obj, y = o.position.y - (b.home ? b.home.y : 0);
      b.m.position.set(o.position.x + b.ox, 0.004, o.position.z + b.oz);
      b.m.material.opacity = b.base * Math.max(0, 1 - y * 1.4);
    }
  };
  return { ground, wall, towel, blobs, addBlob, updateBlobs: update };
}
