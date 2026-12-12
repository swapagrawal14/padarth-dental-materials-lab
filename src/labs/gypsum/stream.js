import { Mesh, TubeGeometry, CatmullRomCurve3, Vector3, MeshPhysicalMaterial } from 'three';

// A poured stream drawn as a curved tube that is rebuilt every frame it moves.
// kind 'water': thin, almost straight, clear. kind 'mix': thick and viscous, falls in a drooping arc with a bulge.
export function createStream(T, mat) {
  const mixMat = T(new MeshPhysicalMaterial({ color: 0xe9e2c9, roughness: 0.3, clearcoat: 0.8 }));
  const mesh = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(), new Vector3(0, -1, 0)]), 2, 0.01, 4), mat.water);
  mesh.visible = false; mesh.renderOrder = 3; mesh.castShadow = false; mesh.frustumCulled = false;
  const pts = [];
  return {
    mesh, mixMat,
    // from/to are {x,y,z}. tt is a running time for the wobble.
    set(from, to, kind = 'water', tt = 0) {
      const viscous = kind === 'mix';
      mesh.visible = from.y - to.y > 0.03;
      if (!mesh.visible) return;
      mesh.material = viscous ? mixMat : mat.water;
      pts.length = 0;
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        const run = viscous ? Math.pow(k, 0.7) : Math.pow(k, 0.85);
        const fall = viscous ? k * k * 0.7 + k * 0.3 : k * k * 0.4 + k * 0.6;
        const wob = Math.sin(tt * 14 + k * 9) * (viscous ? 0.004 : 0.008) * k;
        pts.push(new Vector3(from.x + (to.x - from.x) * run + wob, from.y + (to.y - from.y) * fall, from.z + (to.z - from.z) * run));
      }
      mesh.geometry.dispose();
      mesh.geometry = new TubeGeometry(new CatmullRomCurve3(pts), 14, viscous ? 0.07 : 0.026, 8);
    },
    hide() { mesh.visible = false; },
    dispose() { mesh.geometry.dispose(); },
  };
}
