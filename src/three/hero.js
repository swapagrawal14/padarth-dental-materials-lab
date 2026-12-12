import { Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, PMREMGenerator, Color } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildProps } from '../labs/gypsum/props.js';
import { createPaste } from '../labs/gypsum/paste.js';
import { createRenderer } from './render.js';

const BOWL = { x: -0.95, z: 0.35 };
const TARGET = [-0.15, 0.5, 0.2];

// Home hero: the real gypsum bench with a slow camera drift and paste being stirred in the bowl.
// It uses the procedural props only: no HDR or textures are fetched (RoomEnvironment is generated in code),
// so the home route stays light. Returns a cleanup function. Falls back to media/hero.svg without WebGL.
export function mountHero(stage) {
  const fallback = () => {
    stage.replaceChildren(Object.assign(document.createElement('img'), { src: 'media/hero.svg', alt: 'Rubber mixing bowl with a spatula', width: 800, height: 600 }));
    return () => {};
  };
  const r = createRenderer(stage, { effects: false, exposure: 1.1 });
  if (!r) return fallback();

  const disposables = [];
  const track = (o) => { disposables.push(o); return o; };
  const p = buildProps(track);
  const paste = createPaste([p.mat.mix, p.mat.stone]);

  // Stage the props like step 3 of the lab (mixing).
  p.bowl.position.set(BOWL.x, 0, BOWL.z);
  p.pile.scale.set(1, 0.001, 1);
  p.lid.visible = false; p.steam.visible = false; p.fill.visible = false; p.smear.visible = false; p.bubbles.count = 0;
  p.vib.position.set(1.15, 0, 0.75);
  p.cwater.scale.y = 0.9;
  p.liquid.visible = true; p.liquid.scale.set(0.9, 0.62, 0.9);
  p.mat.mix.color.set(0xdcd2b0); p.mat.mix.opacity = 1; p.mat.mix.roughness = 0.25; p.mat.mix.clearcoat = 0.8;
  paste.look({ cons: 0.45, gloss: 0.9, heat: 0 });
  p.spatula.visible = true;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(r.renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  const hemi = new HemisphereLight(0xfdfbf7, 0xbcd0cc, 0.3);
  const key = new DirectionalLight(0xfff1de, 2.4);
  key.position.set(-3.2, 6.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 20 });
  scene.add(hemi, key, p.ground, p.wall, p.towel, p.blobs, p.extras, p.bowl, p.cyl, p.jar, p.scoop, p.spatula, p.vib);

  const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 80);
  const canvas = r.canvas;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', '3D lab bench: a rubber bowl with plaster being stirred, a measuring cylinder, powder tubs and a vibrator.');

  const wall = p.wall.material;
  const wallLight = new Color(0xd8d8d8), wallDark = new Color(0x4d5d62);
  const look = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    r.renderer.toneMappingExposure = dark ? 0.6 : 1.1;
    p.mat.bench.color.set(dark ? 0x8d9ea2 : 0xffffff);
    scene.environmentIntensity = dark ? 0.5 : 0.9;
    hemi.intensity = dark ? 0.12 : 0.3; key.intensity = dark ? 1.7 : 2.4;
    wall.color.copy(dark ? wallDark : wallLight);
  };
  look();
  document.addEventListener('padarth-theme', look);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const place = (t) => {
    const w = stage.clientWidth || 400, hgt = stage.clientHeight || 300;
    const aspect = w / hgt;
    camera.aspect = aspect;
    // Slow drift: a small orbit around the bowl. Frozen at a pleasant angle under reduced motion.
    const a = reduce ? 0.25 : Math.sin(t * 0.12) * 0.32 + 0.12;
    const lift = reduce ? 0.55 : 0.55 + Math.sin(t * 0.09 + 1) * 0.08;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    const dist = Math.max(5.6 / 2 / (tan * Math.min(aspect, 1.9)), 3.2 / 2 / tan);
    camera.position.set(TARGET[0] + Math.sin(a) * dist, TARGET[1] + lift * dist * 0.5, TARGET[2] + Math.cos(a) * dist);
    camera.lookAt(TARGET[0], TARGET[1], TARGET[2]);
    // On wide stages the headline sits on the left, so push the bench to the right.
    if (aspect > 1.3) camera.setViewOffset(w, hgt, -w * 0.2, 0, w, hgt); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };

  const sp = p.spatula, tmpAng = { v: 0 };
  r.setScene(scene, camera);
  place(0);
  r.start((dt, t) => {
    place(reduce ? 0 : t);
    if (reduce) return;
    tmpAng.v = t * 2.2;
    const a = tmpAng.v;
    sp.position.set(BOWL.x + Math.sin(a * 0.5) * 0.27, 0.62, BOWL.z + Math.sin(a) * 0.13);
    sp.rotation.set(0.2, 0, -0.35);
    p.liquid.rotation.y = a * 0.5;
    p.liquid.updateWorldMatrix(true, false);
    const q = sp.position.clone(); p.liquid.worldToLocal(q);
    paste.stir(q.x, q.z, true);
    paste.update(dt, t);
    p.updateBlobs();
  });
  if (reduce) { sp.position.set(BOWL.x + 0.2, 0.62, BOWL.z); sp.rotation.set(0.2, 0, -0.35); r.renderOnce(); }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); r.dispose(); fallback(); });
  const ro = new ResizeObserver(() => { place(performance.now() / 1000); if (reduce) r.renderOnce(); });
  ro.observe(stage);

  return () => {
    ro.disconnect();
    document.removeEventListener('padarth-theme', look);
    disposables.forEach((d) => d.dispose && d.dispose());
    env.dispose(); pmrem.dispose();
    r.dispose();
  };
}
