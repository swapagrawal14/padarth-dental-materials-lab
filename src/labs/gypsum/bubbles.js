import { Mesh, SphereGeometry, RingGeometry, MeshBasicMaterial, DoubleSide, Group } from 'three';

// Spots inside the tray arch (vib-local coordinates).
export const BUBBLE_SPOTS = Array.from({ length: 48 }, (_, i) => {
  const a = (i * 2.399) % (Math.PI * 2), r = Math.sqrt((i + 0.5) / 48) * 0.42;
  return [Math.cos(a) * r * 1.1, 0.565, -(0.12 + Math.sin(a) * r * 0.55)];
});

// Places the first n of the 48 instanced bubbles on the poured surface.
export function placeBubbles(p, n) {
  p.bubbles.count = n;
  for (let i = 0; i < n; i++) {
    const [x, y, z] = BUBBLE_SPOTS[i];
    p.dummy.position.set(x, y, z);
    p.dummy.scale.setScalar(0.7 + ((i * 37) % 10) / 14);
    p.dummy.updateMatrix();
    p.bubbles.setMatrixAt(i, p.dummy.matrix);
  }
  p.bubbles.instanceMatrix.needsUpdate = true;
}

// Bubbles that leave the surface while the vibrator runs: each rises a little, then pops with a flash ring.
export function createPops(T, mat, parent, at) {
  const g = new Group();
  g.position.copy(at);
  parent.add(g);
  const sph = T(new SphereGeometry(0.03, 10, 8)), ring = T(new RingGeometry(0.03, 0.045, 20));
  const ringMat = T(new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: DoubleSide, depthWrite: false }));
  const items = [];
  for (let i = 0; i < 10; i++) {
    const b = new Mesh(sph, mat.bubble), r = new Mesh(ring, ringMat.clone());
    r.rotation.x = -Math.PI / 2;
    b.visible = r.visible = false;
    g.add(b, r);
    items.push({ b, r, age: 9, x: 0, z: 0 });
  }
  let next = 0;
  return {
    pop(i) {
      const it = items[next++ % items.length], s = BUBBLE_SPOTS[i % 48];
      it.age = 0; it.x = s[0]; it.z = s[2]; it.y = s[1];
    },
    update(dt) {
      for (const it of items) {
        if (it.age > 0.7) { it.b.visible = it.r.visible = false; continue; }
        it.age += dt;
        const k = it.age / 0.7;
        const rise = Math.min(1, k * 2);
        it.b.visible = k < 0.5;
        it.b.position.set(it.x, it.y + rise * 0.08, it.z);
        it.b.scale.setScalar(1 + rise * 0.4);
        it.r.visible = k >= 0.45;
        it.r.position.set(it.x, it.y + 0.082, it.z);
        it.r.scale.setScalar(1 + (k - 0.5) * 8);
        it.r.material.opacity = k >= 0.45 ? Math.max(0, 0.9 * (1 - (k - 0.45) / 0.55)) : 0;
      }
    },
    dispose() { items.forEach((it) => it.r.material.dispose()); },
  };
}
