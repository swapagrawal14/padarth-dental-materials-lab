import { Group, Mesh, LatheGeometry, CylinderGeometry, SphereGeometry, Vector2 } from 'three';
import { labelTexture } from './canvas.js';
import { grain } from './bowl.js';

const BRANDS = {
  II: { brand: 'KALPA DENTAL', product: 'Model Plaster', type: 'TYPE II', color: '#5f8296', note: 'Plaster of Paris' },
  III: { brand: 'KALPA DENTAL', product: 'Hard Stone', type: 'TYPE III', color: '#b58d3f', note: 'Dental stone' },
  IV: { brand: 'KALPA DENTAL', product: 'Die Stone', type: 'TYPE IV', color: '#4f8a6b', note: 'High strength' },
};

// One labelled tub: lathe wall with rolled rim, printed label ring. Origin at the centre of the tub height.
function tub(T, mat, r, h, spec, lid) {
  const v = (a) => a.map(([x, y]) => new Vector2(x, y));
  const hh = h / 2, t = 0.04;
  const wall = new Mesh(T(new LatheGeometry(v([
    [0, -hh], [r * 0.9, -hh], [r, -hh + 0.03], [r, hh - 0.02], [r + 0.012, hh - 0.012], [r + 0.012, hh + 0.004], [r - 0.012, hh + 0.01],
    [r - t, hh - 0.02], [r - t, -hh + t + 0.01], [0, -hh + t],
  ]), 56)), mat.jar);
  const label = new Mesh(T(new CylinderGeometry(r + 0.004, r + 0.004, h * 0.62, 56, 1, true)), T(mat.jar.clone()));
  label.material.map = T(labelTexture(BRANDS[spec]));
  label.material.color.set(0xffffff); label.material.roughness = 0.5; label.material.clearcoat = 0.1;
  label.position.y = -h * 0.04;
  label.rotation.y = Math.PI;
  const g = new Group();
  g.add(wall, label);
  if (lid) {
    const l = new Mesh(T(new LatheGeometry(v([[0, hh + 0.09], [r * 0.6, hh + 0.09], [r * 0.85, hh + 0.075], [r + 0.03, hh + 0.04], [r + 0.03, hh - 0.04], [r - 0.01, hh - 0.04], [r - 0.01, hh], [0, hh]]), 56)), mat.tubLid);
    g.add(l);
  }
  return g;
}

// Main tub (open, Type III) with a powder heap, plus two closed tubs (Type II and IV) behind it.
export function buildPowder(T, mat) {
  const jar = tub(T, mat, 0.5, 0.8, 'III', false);
  const mg = T(new SphereGeometry(0.46, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2));
  grain(mg, 0.014);
  const jmound = new Mesh(mg, mat.powder);
  jmound.position.y = 0.2; jmound.scale.y = 0.45;
  jar.add(jmound);
  jar.position.set(1.0, 0.4, -0.95);

  const extras = new Group();
  const a = tub(T, mat, 0.38, 0.64, 'II', true); a.position.set(0.15, 0.32, -1.5); a.rotation.y = 0.25;
  const b = tub(T, mat, 0.36, 0.6, 'IV', true); b.position.set(1.95, 0.3, -1.5); b.rotation.y = -0.2;
  extras.add(a, b);
  return { jar, jmound, extras };
}
