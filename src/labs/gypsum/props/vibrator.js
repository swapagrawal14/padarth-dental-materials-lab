import { Group, Mesh, Shape, ExtrudeGeometry, CylinderGeometry, SphereGeometry, BoxGeometry, TubeGeometry, CatmullRomCurve3, Vector3, CanvasTexture, SRGBColorSpace, PlaneGeometry, MeshStandardMaterial } from 'three';

const rrect = (w, d, r) => {
  const s = new Shape(), x = w / 2, y = d / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};

// Plaster vibrator: enamelled housing, black rubber platform, rocker switch, intensity dial, LED, mains cord and feet.
// Origin at the bench under the centre; the platform top is at y = 0.35 where the tray sits.
export function buildVibrator(T, mat) {
  const vib = new Group();
  const lay = (geo) => { geo.rotateX(-Math.PI / 2); return T(geo); };   // shape y -> world -z, extrusion up
  const housing = new Mesh(lay(new ExtrudeGeometry(rrect(1.7, 1.4, 0.16), { depth: 0.22, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 10 })), mat.vib);
  housing.position.y = 0.04;
  const plate = new Mesh(lay(new ExtrudeGeometry(rrect(1.5, 1.2, 0.12), { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 10 })), mat.vibRubber);
  plate.position.y = 0.3;
  vib.add(housing, plate);
  for (const [x, z] of [[-0.7, -0.55], [0.7, -0.55], [-0.7, 0.55], [0.7, 0.55]]) {
    const f = new Mesh(T(new CylinderGeometry(0.07, 0.08, 0.05, 16)), mat.vibRubber);
    f.position.set(x, 0.025, z); vib.add(f);
  }
  // Front panel controls.
  const front = 0.72;
  const rocker = new Mesh(T(new BoxGeometry(0.17, 0.09, 0.05)), mat.rocker);
  rocker.position.set(-0.55, 0.17, front); rocker.rotation.x = -0.18;
  const bezel = new Mesh(T(new BoxGeometry(0.22, 0.13, 0.02)), mat.dark);
  bezel.position.set(-0.55, 0.17, front - 0.012);
  const dial = new Mesh(T(new CylinderGeometry(0.095, 0.1, 0.05, 28)), mat.dial);
  dial.position.set(0.5, 0.17, front + 0.01); dial.rotation.x = Math.PI / 2;
  const tick = new Mesh(T(new BoxGeometry(0.014, 0.012, 0.075)), mat.vib);
  tick.position.set(0.5, 0.17 + 0.02, front + 0.05); tick.rotation.x = 0; tick.rotation.z = 0;
  const led = new Mesh(T(new SphereGeometry(0.022, 14, 10)), mat.led);
  led.position.set(-0.2, 0.17, front + 0.005); led.scale.z = 0.6;
  vib.add(bezel, rocker, dial, tick, led);
  // Small printed model plate.
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const x = c.getContext('2d'); x.fillStyle = '#d4d9d6'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#2b3b40'; x.font = '700 26px Inter, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VIBRO-MIX  60 Hz', 128, 34);
  const tx = T(new CanvasTexture(c)); tx.colorSpace = SRGBColorSpace;
  const plateLabel = new Mesh(T(new PlaneGeometry(0.4, 0.1)), T(new MeshStandardMaterial({ map: tx, roughness: 0.5 })));
  plateLabel.position.set(0.02, 0.1, front + 0.016);
  vib.add(plateLabel);
  // Cord leaves the right side and runs off to the right.
  const cord = new Mesh(T(new TubeGeometry(new CatmullRomCurve3([new Vector3(0.85, 0.16, -0.3), new Vector3(1.0, 0.12, -0.3), new Vector3(1.25, 0.03, -0.18), new Vector3(1.65, 0.025, 0.1), new Vector3(2.1, 0.025, 0.0), new Vector3(2.6, 0.025, 0.2)]), 40, 0.022, 8)), mat.cord);
  const relief = new Mesh(T(new CylinderGeometry(0.03, 0.04, 0.11, 12)), mat.cord);
  relief.rotation.z = Math.PI / 2; relief.position.set(0.87, 0.16, -0.3);
  vib.add(cord, relief);
  vib.position.set(1.15, 0, 0.75);
  return vib;
}
