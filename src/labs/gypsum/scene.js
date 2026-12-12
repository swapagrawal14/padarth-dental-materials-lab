import { Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, Color, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildProps } from './props.js';
import { TEXTURE_FILES } from './props/materials.js';
import { createTweens, lerp } from './anim.js';
import { createPaste } from './paste.js';
import { createStream } from './stream.js';
import { createRig } from './camera.js';
import { createRenderer } from '../../three/render.js';
import { loadEnv, loadTexture, loadAll } from '../../three/loader.js';
import { showLoading } from '../../ui/loading.js';
import { stopAllLoops } from '../../ui/sound.js';

const ENV_URL = 'media/env/studio_512.hdr';
const WATER = new Color(0x8fbcc2), CREAM = new Color(0xdcd2b0), CHALK = new Color(0xf2eee2), WARM = new Color(0xf0cfa6), SALIVA = new Color(0xe3c98a);
const STONE = new Color(0xd9c47c);
const tmp = new Color();

// Stage with the 3D bench. Always returns the same API; when WebGL is missing, `ok` is false,
// nothing is drawn and the animations still run so the procedure and result card keep working.
export function createScene(stage) {
  const disposables = [];
  const track = (o) => { disposables.push(o); return o; };
  const p = buildProps(track);
  const paste = createPaste([p.mat.mix, p.mat.stone]);
  p.flow = createStream(track, p.mat);
  const frame = [];
  let scene = null, camera = null, controls = null, dead = false, envTex = null, ro = null, r = null, holder = null, loadBar = null, loadHost = null, themeLook = null;
  const target = new Vector3(-0.2, 0.45, 0.15);
  let zoom = 1, fit = () => {}, rig = null;

  // The shared renderer redraws every frame while the stage is on screen, so draw() is only a hook for the animations.
  const draw = () => {};
  const tweens = createTweens(draw);
  const reduceMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Idle throttle: after 3 s without a tween or pointer input the scene redraws at ~20 fps (5 fps with reduced motion).
  let lastActive = performance.now(), idleAcc = 0;
  const wake = () => { lastActive = performance.now(); };
  const run = (...a) => { wake(); return tweens.run(...a); };

  const animate = (dt, t) => {
    if (performance.now() - lastActive > 3000) {
      idleAcc += dt;
      if (idleAcc < (reduceMotion ? 0.2 : 0.05)) return false;
      dt = Math.min(0.1, idleAcc); idleAcc = 0;
    }
    paste.update(dt, t);
    p.pops.update(dt);
    for (const f of frame) f(dt, t);
    if (p.steam.visible) {
      p.puffs.forEach((m, i) => {
        const k = (t * 0.45 + i / p.puffs.length) % 1;
        m.position.set(Math.sin(i * 2.1 + t) * 0.22, 0.2 + k * 0.9, Math.cos(i * 1.7) * 0.2);
        m.scale.setScalar(0.5 + k * 1.3);
        m.material.opacity = 0.35;
      });
    }
    p.pile.visible = p.pile.scale.y > 0.01;
    p.updateBlobs();
  };

  holder = document.createElement('div');
  holder.className = 'lab-canvas';
  stage.prepend(holder);
  r = createRenderer(holder, { exposure: 1.2 });
  const ok = !!r;

  if (ok) {
    const canvas = r.canvas;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', '3D lab bench: rubber bowl, measuring cylinder, powder tubs, vibrator and impression tray. Drag to look around.');
    canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';

    scene = new Scene();
    scene.environmentIntensity = 1.0;
    scene.add(new HemisphereLight(0xfdfbf7, 0xbcd0cc, 0.25));
    const key = new DirectionalLight(0xfff1de, 2.4);
    key.position.set(-3.2, 6.5, 4.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 20 });
    scene.add(key, p.ground, p.wall, p.towel, p.blobs, p.extras, p.bowl, p.cyl, p.stream, p.flow.mesh, p.jar, p.scoop, p.spatula, p.vib);

    camera = new PerspectiveCamera(32, 4 / 3, 0.1, 80);
    controls = new OrbitControls(camera, canvas);
    controls.target.copy(target);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = 0.5; controls.maxPolarAngle = 1.3;
    controls.minAzimuthAngle = -0.7; controls.maxAzimuthAngle = 0.7;
    controls.minDistance = 5; controls.maxDistance = 16;

    fit = () => {
      const w = stage.clientWidth || 400, h = stage.clientHeight || 300;
      camera.aspect = w / h;
      const t = Math.tan((camera.fov * Math.PI) / 360);
      const dist = Math.max(5.1 / 2 / (t * camera.aspect), 3.0 / 2 / t) * zoom;
      const dir = camera.position.clone().sub(controls.target).normalize();
      camera.position.copy(controls.target).addScaledVector(dir, dist);
      camera.updateProjectionMatrix();
      controls.update();
    };
    camera.position.copy(target).add(new Vector3(0, 0.8, 1).normalize().multiplyScalar(9));
    fit();
    rig = createRig({ camera, controls, tweens, getZoom: () => zoom, setZoom: (z) => { zoom = z; }, fit });
    r.setScene(scene, camera);
    // Dark theme: lower exposure and a darker backdrop so the bench is not glaring.
    themeLook = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      r.renderer.toneMappingExposure = dark ? 0.75 : 1.2;
      p.mat.bench.color.set(dark ? 0x8d9ea2 : 0xffffff);
      scene.environmentIntensity = dark ? 0.55 : 1.0;
      p.wall.material.color.set(dark ? 0x4d5d62 : 0xd8d8d8);
    };
    themeLook();
    document.addEventListener('padarth-theme', themeLook);
    r.start((dt, t) => animate(dt, t));
    for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown']) stage.addEventListener(ev, wake, { passive: true });
    controls.addEventListener('change', wake);
    ro = new ResizeObserver(fit);
    ro.observe(stage);
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; stage.classList.add('no-gl'); });

    // Lab assets are lazy: HDRI environment and textures load now (same-origin files) with a progress bar.
    loadHost = document.createElement('div');
    loadHost.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;z-index:3;pointer-events:none';
    stage.append(loadHost);
    loadBar = showLoading(loadHost, 'Setting up the bench');
    const names = Object.keys(TEXTURE_FILES);
    loadAll([
      (rep) => loadEnv(r.renderer, ENV_URL, rep),
      ...names.map((n) => () => loadTexture(TEXTURE_FILES[n][0], { srgb: TEXTURE_FILES[n][1] }).catch(() => null)),
    ], (f) => loadBar && loadBar.set(f)).then(([env, ...texs]) => {
      if (dead) { env && env.dispose(); texs.forEach((t) => t && t.dispose()); return; }
      envTex = env; scene.environment = env;
      texs.forEach((t) => t && disposables.push(t));
      p.applyTextures(Object.fromEntries(names.map((n, i) => [n, texs[i]])));
    }).catch(() => {}).finally(() => { if (loadBar) loadBar.done(); if (loadHost) loadHost.remove(); });
  } else {
    holder.remove();
    stage.classList.add('no-gl');
  }

  // Live look of the mix (and of the poured tray). vol 0..1 how full, cons 0 thin..1 solid, gloss 0..1, heat 0..1.
  const paint = ({ vol = 1, trayOnly = false, cons = 0, gloss = 0.9, heat = 0, tint = 0, wet = 0 }) => {
    const m = p.mat.mix;
    tmp.copy(WATER).lerp(CREAM, Math.min(1, cons * 2)).lerp(CHALK, Math.max(0, cons * 2 - 1)).lerp(WARM, heat * 0.4).lerp(SALIVA, tint * 0.35);
    m.color.copy(tmp);
    p.mat.stone.color.copy(tmp).lerp(STONE, Math.min(1, cons * 1.4) * 0.75);
    p.mat.stone.roughness = 0.9 - 0.35 * gloss;
    p.mat.stone.emissive.set(0xff7a30); p.mat.stone.emissiveIntensity = heat * 0.4;
    m.roughness = 0.92 - 0.8 * gloss;
    m.clearcoat = gloss * 0.9;
    m.opacity = lerp(0.5, 1, Math.min(1, cons * 3));
    paste.look({ cons, gloss, heat });
    m.emissiveIntensity = heat * 0.55;
    // watery stage: lower and wider; thick: heaped dome
    if (!trayOnly) p.liquid.scale.set(lerp(0.96, 0.88, cons), Math.max(0.01, vol * (0.1 + 0.8 * cons + wet * 0.2)), lerp(0.96, 0.88, cons));
    p.liquid.visible = vol > 0.02 && !trayOnly;
    draw();
  };

  const dispose = () => {
    dead = true;
    tweens.dispose();
    stopAllLoops();
    for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown']) stage.removeEventListener(ev, wake);
    p.pops.dispose(); p.flow.dispose();
    ro && ro.disconnect();
    themeLook && document.removeEventListener('padarth-theme', themeLook);
    controls && controls.dispose();
    disposables.forEach((d) => d.dispose && d.dispose());
    if (loadBar) loadBar.done();
    if (loadHost) loadHost.remove();
    if (envTex) envTex.dispose();
    if (r) r.dispose();
    holder && holder.remove();
  };

  // Eased camera move to a named pose (see camera.js) or {target, zoom, az, polar}.
  const pose = (name, dur = 0.8) => (rig ? rig.to(name, dur) : Promise.resolve());
  const focus = (pt, z, dur = 0.9) => pose({ target: pt, zoom: z }, dur);
  const home = () => pose('home', 0.6);

  // Screen-space circle (px, relative to the stage) around a prop, for the pointer hit areas.
  const v = new Vector3(), v2 = new Vector3();
  const screenRect = (obj, radius) => {
    if (!camera) return null;
    const sw = stage.clientWidth, sh = stage.clientHeight;
    obj.getWorldPosition(v); v2.copy(v).addScaledVector(new Vector3().setFromMatrixColumn(camera.matrixWorld, 0), radius);
    v.project(camera); v2.project(camera);
    const x = (v.x + 1) / 2 * sw, y = (1 - v.y) / 2 * sh;
    return { x, y, r: Math.abs((v2.x - v.x) / 2 * sw) };
  };
  return { ok, p, paste, pose, screenRect, onFrame: (f) => frame.push(f), paint, draw, dispose, focus, home, tween: run, alive: () => !dead, flush: tweens.flush };
}
