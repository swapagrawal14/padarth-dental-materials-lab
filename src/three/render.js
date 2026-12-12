import { WebGLRenderer, ACESFilmicToneMapping, SRGBColorSpace, PCFSoftShadowMap, Vector2 } from 'three';

// Shared renderer for the lab scenes and the hero.
//   const r = createRenderer(canvasHost, { onFallback })   -> null when WebGL is unavailable
//   r.setScene(scene, camera); r.start((dt, t) => {...}); r.dispose()
// Handles: ACES tone mapping, sRGB output, DPR capped at 2, soft shadows, resize, pausing
// when off screen or the tab is hidden, an fps governor, and optional post effects (GTAO, bloom).

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch { return false; }
}

// Quality tiers, highest first. The governor walks down when the frame rate stays low.
// tier 3: AO + bloom, tier 2: bloom only, tier 1: plain render. After that the DPR is reduced.
const MAX_TIER = 3;

export function createRenderer(host, { effects = true, exposure = 1.05, alpha = true } = {}) {
  if (!webglAvailable()) return null;
  let renderer;
  try {
    renderer = new WebGLRenderer({ antialias: true, alpha, powerPreference: 'low-power' });
  } catch { return null; }
  if (!renderer.getContext()) return null;

  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  const canvas = renderer.domElement;
  host.append(canvas);

  let scene = null, camera = null, composer = null, gtao = null, bloom = null;
  let tier = effects ? MAX_TIER : 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let visible = true, running = false, raf = 0, last = 0, ema = 60, slowMs = 0, disposed = false;
  let update = null;
  const size = new Vector2();

  const applySize = () => {
    const w = Math.max(1, host.clientWidth), hgt = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, hgt, false);
    canvas.style.width = '100%'; canvas.style.height = '100%';
    if (camera && camera.isPerspectiveCamera) { camera.aspect = w / hgt; camera.updateProjectionMatrix(); }
    if (composer) { composer.setPixelRatio(dpr); composer.setSize(w, hgt); }
    renderer.getSize(size);
  };

  // Post effects are lazy addons so scenes without them never download the code.
  async function buildComposer() {
    if (!effects || composer || !scene || !camera) return;
    const [{ EffectComposer }, { RenderPass }, { GTAOPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all([
      import('three/examples/jsm/postprocessing/EffectComposer.js'),
      import('three/examples/jsm/postprocessing/RenderPass.js'),
      import('three/examples/jsm/postprocessing/GTAOPass.js'),
      import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
      import('three/examples/jsm/postprocessing/OutputPass.js'),
    ]);
    if (disposed) return;
    const w = Math.max(1, host.clientWidth), hgt = Math.max(1, host.clientHeight);
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    gtao = new GTAOPass(scene, camera, w, hgt);
    gtao.output = GTAOPass.OUTPUT.Default;
    composer.addPass(gtao);
    bloom = new UnrealBloomPass(new Vector2(w, hgt), 0.18, 0.6, 0.92); // light bloom, only on highlights
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    applyTier();
    applySize();
  }

  function applyTier() {
    if (gtao) gtao.enabled = tier >= 3;
    if (bloom) bloom.enabled = tier >= 2;
  }

  function degrade() {
    if (tier > 1) tier -= 1;
    else if (dpr > 1) dpr = Math.max(1, dpr - 0.5);
    else return;
    applyTier(); applySize();
  }

  function frame(now) {
    raf = 0;
    if (!running || disposed) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    // Governor: EMA of fps; under 40 for about 2 s, step quality down once.
    ema += (1 / Math.max(dt, 0.001) - ema) * 0.1;
    slowMs = ema < 40 ? slowMs + dt * 1000 : 0;
    if (slowMs > 2000) { slowMs = 0; ema = 60; degrade(); }
    // update() may return false to skip drawing this frame (idle scenes).
    const draw = update ? update(dt, now / 1000) !== false : true;
    if (!draw) { /* nothing changed */ }
    else if (composer && tier > 1) composer.render(dt);
    else if (scene && camera) renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }

  const shouldRun = () => visible && !document.hidden && !!update;
  function sync() {
    if (shouldRun() && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
    else if (!shouldRun() && running) { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  }

  const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; sync(); });
  io.observe(host);
  const ro = new ResizeObserver(applySize);
  ro.observe(host);
  document.addEventListener('visibilitychange', sync);

  return {
    renderer, canvas,
    get tier() { return tier; },
    setScene(s, c) { scene = s; camera = c; applySize(); if (effects) buildComposer().catch(() => { tier = 1; }); },
    start(fn) { update = fn; sync(); },
    renderOnce() { if (scene && camera) renderer.render(scene, camera); },
    resize: applySize,
    dispose() {
      if (disposed) return;
      disposed = true; running = false;
      if (raf) cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      document.removeEventListener('visibilitychange', sync);
      if (composer) composer.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
