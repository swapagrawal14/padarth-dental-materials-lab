import {
  WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace,
  PCFSoftShadowMap, Color, Vector3,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildProps } from './props.js';
import { createTweens, lerp } from './anim.js';

const hasWebGL = () => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
};
const WATER = new Color(0xc8d6d6), CREAM = new Color(0xe9e2c9), CHALK = new Color(0xf6f3ea), WARM = new Color(0xf0cfa6), SALIVA = new Color(0xe3c98a);
const tmp = new Color();

// Stage with the 3D bench. Always returns the same API; when WebGL is missing, `ok` is false,
// nothing is drawn and the animations still run so the procedure and result card keep working.
export function createScene(stage) {
  const disposables = [];
  const track = (o) => { disposables.push(o); return o; };
  const p = buildProps(track);
  let renderer = null, scene = null, camera = null, controls = null, visible = true, dead = false, pmrem = null, envTex = null;
  let io = null, ro = null;
  const target = new Vector3(-0.2, 0.45, 0.15);
  let zoom = 1, baseDist = 9, fit = () => {};

  const draw = () => {
    if (!renderer || dead || !visible || document.hidden) return;
    if (p.steam.visible) {
      const t = performance.now() / 1000;
      p.puffs.forEach((m, i) => {
        const k = (t * 0.45 + i / p.puffs.length) % 1;
        m.position.set(Math.sin(i * 2.1 + t) * 0.22, 0.2 + k * 0.9, Math.cos(i * 1.7) * 0.2);
        m.scale.setScalar(0.5 + k * 1.3);
        m.material.opacity = 0.35;
      });
    }
    renderer.render(scene, camera);
  };
  const tweens = createTweens(draw);

  const ok = hasWebGL() && (() => {
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      return !!renderer.getContext();
    } catch { renderer = null; return false; }
  })();

  if (ok) {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFSoftShadowMap;
    const canvas = renderer.domElement;
    canvas.className = 'lab-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', '3D lab bench: rubber bowl, measuring cylinder, powder, vibrator and impression tray. Drag to look around.');
    stage.prepend(canvas);

    scene = new Scene();
    pmrem = new PMREMGenerator(renderer);
    envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;
    scene.add(new HemisphereLight(0xfdfbf7, 0xbcd0cc, 0.6));
    const key = new DirectionalLight(0xfff4e6, 2.2);
    key.position.set(3, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 5;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
    scene.add(key, p.ground, p.bowl, p.cyl, p.stream, p.jar, p.scoop, p.spatula, p.vib);

    camera = new PerspectiveCamera(32, 4 / 3, 0.1, 60);
    camera.position.set(0, 5, 8);
    controls = new OrbitControls(camera, canvas);
    controls.target.copy(target);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = 0.5; controls.maxPolarAngle = 1.3;
    controls.minAzimuthAngle = -0.7; controls.maxAzimuthAngle = 0.7;
    controls.minDistance = 5; controls.maxDistance = 16;
    controls.addEventListener('change', draw);

    fit = () => {
      const w = stage.clientWidth || 400, h = stage.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const t = Math.tan((camera.fov * Math.PI) / 360);
      const dist = Math.max(5.1 / 2 / (t * camera.aspect), 3.0 / 2 / t) * zoom;
      baseDist = dist / zoom;
      const dir = camera.position.clone().sub(controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(dir, dist);
      camera.updateProjectionMatrix();
      controls.update();
      draw();
    };
    camera.position.copy(target).add(new Vector3(0, 0.8, 1).normalize().multiplyScalar(9));
    fit();
    ro = new ResizeObserver(fit);
    ro.observe(stage);
    io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) draw(); }, { threshold: 0.02 });
    io.observe(stage);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; stage.classList.add('no-gl'); });
  } else {
    stage.classList.add('no-gl');
  }
  const onVis = () => { if (!document.hidden) draw(); };
  document.addEventListener('visibilitychange', onVis);

  // Live look of the mix (and of the poured tray). vol 0..1 how full, cons 0 thin..1 solid, gloss 0..1, heat 0..1.
  const paint = ({ vol = 1, trayOnly = false, cons = 0, gloss = 0.9, heat = 0, tint = 0, wet = 0 }) => {
    const m = p.mat.mix;
    tmp.copy(WATER).lerp(CREAM, Math.min(1, cons * 2)).lerp(CHALK, Math.max(0, cons * 2 - 1)).lerp(WARM, heat * 0.4).lerp(SALIVA, tint * 0.35);
    m.color.copy(tmp);
    m.roughness = 0.92 - 0.8 * gloss;
    m.clearcoat = gloss * 0.9;
    m.opacity = 1;
    m.emissiveIntensity = heat * 0.55;
    // watery stage: lower and wider; thick: heaped dome
    if (!trayOnly) p.liquid.scale.set(lerp(0.96, 0.88, cons), Math.max(0.01, vol * (0.1 + 0.42 * cons + wet * 0.2)), lerp(0.96, 0.88, cons));
    p.liquid.visible = vol > 0.02 && !trayOnly;
    draw();
  };

  const dispose = () => {
    dead = true;
    tweens.dispose();
    document.removeEventListener('visibilitychange', onVis);
    io && io.disconnect(); ro && ro.disconnect();
    controls && controls.dispose();
    disposables.forEach((d) => d.dispose && d.dispose());
    if (renderer) { envTex.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); }
  };

  // Glide the camera to look at a point (world coords) at a zoom factor of the fitted distance.
  const focus = (pt, z, dur = 0.9) => {
    if (!controls) return Promise.resolve();
    const from = controls.target.clone(), z0 = zoom, to = new Vector3(...pt);
    return tweens.run(dur, (k) => { controls.target.lerpVectors(from, to, k); zoom = lerp(z0, z, k); fit(); });
  };
  const home = () => focus([target.x, target.y, target.z], 1, 0.6);
  return { ok, p, paint, draw, dispose, focus, home, tween: tweens.run, flush: tweens.flush };
}
