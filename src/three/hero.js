import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, LatheGeometry, Vector2, MeshStandardMaterial, MeshPhysicalMaterial,
  CylinderGeometry, SphereGeometry, DirectionalLight, HemisphereLight, PlaneGeometry, ShadowMaterial,
  PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, PCFSoftShadowMap, DoubleSide,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Rotating rubber mixing bowl with a spatula. Returns a cleanup function.
// Falls back to the static media/hero.svg if WebGL is unavailable.
export function mountHero(stage) {
  const fallback = () => {
    stage.replaceChildren(Object.assign(document.createElement('img'), { src: 'media/hero.svg', alt: 'Rubber mixing bowl with a spatula', width: 800, height: 600 }));
    return () => {};
  };

  // Probe first so three.js does not log console errors when WebGL is off.
  try {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return fallback();
  } catch { return fallback(); }

  let renderer;
  try {
    const canvas = document.createElement('canvas');
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch { return fallback(); }
  if (!renderer.getContext()) return fallback();

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Rotating rubber mixing bowl with a spatula');
  stage.append(canvas);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new PerspectiveCamera(32, 4 / 3, 0.1, 50);
  camera.position.set(0, 3.1, 6.2);
  camera.lookAt(0, 0.55, 0);

  scene.add(new HemisphereLight(0xfdfbf7, 0xbcd0cc, 0.6));
  const key = new DirectionalLight(0xfff4e6, 2.2);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.camera.left = -3; key.shadow.camera.right = 3; key.shadow.camera.top = 3; key.shadow.camera.bottom = -3;
  scene.add(key);

  const disposables = [];
  const track = (o) => { disposables.push(o); return o; };

  const rubber = track(new MeshPhysicalMaterial({ color: 0x1f7a80, roughness: 0.62, metalness: 0, sheen: 0.6, sheenRoughness: 0.5, sheenColor: 0x7fc4c8, side: DoubleSide }));
  const mix = track(new MeshStandardMaterial({ color: 0xf1ede3, roughness: 0.85, metalness: 0 }));
  const steel = track(new MeshStandardMaterial({ color: 0xc9ced0, roughness: 0.28, metalness: 0.95 }));
  const handleMat = track(new MeshStandardMaterial({ color: 0xb4472c, roughness: 0.5, metalness: 0.05 }));

  // Bowl profile (outer wall down to the foot, then back up the inside), lathed around Y.
  const prof = [[0, 0], [0.55, 0], [0.8, 0.06], [1.35, 0.55], [1.7, 1.15], [1.74, 1.22], [1.68, 1.24], [1.62, 1.16], [1.28, 0.68], [0.78, 0.2], [0, 0.16]]
    .map(([x, y]) => new Vector2(x, y));
  const bowl = new Mesh(track(new LatheGeometry(prof, 64)), rubber);
  bowl.castShadow = bowl.receiveShadow = true;

  const fill = new Mesh(track(new CylinderGeometry(1.3, 1.3, 0.02, 64)), mix);
  fill.position.y = 0.62;
  fill.receiveShadow = true;

  const spatula = new Group();
  const handle = new Mesh(track(new CylinderGeometry(0.1, 0.12, 1.5, 24)), handleMat);
  handle.position.y = 0.75;
  const collar = new Mesh(track(new CylinderGeometry(0.12, 0.12, 0.2, 24)), steel);
  collar.position.y = -0.05;
  const blade = new Mesh(track(new SphereGeometry(0.34, 32, 16)), steel);
  blade.scale.set(0.55, 1.45, 0.12);
  blade.position.y = -0.5;
  spatula.add(handle, collar, blade);
  spatula.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  spatula.position.set(0.45, 0.62, 0.3);
  spatula.rotation.set(0.35, 0, -0.75);

  const ground = new Mesh(track(new PlaneGeometry(14, 14)), track(new ShadowMaterial({ opacity: 0.16 })));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;

  const model = new Group();
  model.add(bowl, fill, spatula);
  scene.add(ground, model);

  const draw = () => renderer.render(scene, camera);
  const resize = () => {
    const w = stage.clientWidth || 400, hgt = stage.clientHeight || 300;
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    camera.position.z = camera.aspect < 1 ? 8 : 6.2;
    camera.updateProjectionMatrix();
    draw(); // setSize clears the buffer; redraw so reduced-motion or paused heroes stay visible
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(stage);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, raf = 0, last = performance.now(), t = 0, dead = false;

  const frame = (now) => {
    raf = 0;
    if (dead || !visible || document.hidden) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now; t += dt;
    model.rotation.y += dt * 0.35;
    spatula.rotation.z = -0.75 + Math.sin(t * 1.4) * 0.06;
    draw();
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf && !reduce && !dead) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  model.rotation.y = 0.5;
  draw();

  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { threshold: 0.05 });
  io.observe(stage);
  const onVis = () => { if (!document.hidden) start(); };
  document.addEventListener('visibilitychange', onVis);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; fallback(); });
  start();

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    io.disconnect(); ro.disconnect();
    document.removeEventListener('visibilitychange', onVis);
    disposables.forEach((d) => d.dispose());
    envTex.dispose(); pmrem.dispose(); renderer.dispose();
  };
}
