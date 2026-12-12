import { PMREMGenerator, TextureLoader, DataTexture, LinearFilter, LinearSRGBColorSpace, EquirectangularReflectionMapping, SRGBColorSpace, RepeatWrapping } from 'three';

// Asset helpers. All URLs are same-origin files under media/ (no runtime network requests to other hosts).
// Every loader takes an optional onProgress(fraction) so the loading bar can show real progress.

async function fetchBuffer(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !total || !onProgress) { const b = await res.arrayBuffer(); if (onProgress) onProgress(1); return b; }
  const reader = res.body.getReader();
  const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length; onProgress(Math.min(1, got / total));
  }
  const out = new Uint8Array(got); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out.buffer;
}

// Environment map: an .hdr is decoded and prefiltered with PMREM. If the file is missing or fails,
// fall back to the procedural RoomEnvironment so the scene is still lit. Returns a PMREM render target texture.
export async function loadEnv(renderer, url, onProgress) {
  const pmrem = new PMREMGenerator(renderer);
  try {
    if (!url) throw new Error('no env url');
    const { RGBELoader } = await import('three/examples/jsm/loaders/RGBELoader.js');
    const buf = await fetchBuffer(url, onProgress);
    const data = new RGBELoader().parse(buf);
    const tex = new DataTexture(data.data, data.width, data.height, data.format, data.type);
    tex.colorSpace = LinearSRGBColorSpace;
    tex.minFilter = LinearFilter; tex.magFilter = LinearFilter; tex.generateMipmaps = false; tex.flipY = true;
    tex.mapping = EquirectangularReflectionMapping; tex.needsUpdate = true;
    const rt = pmrem.fromEquirectangular(tex);
    tex.dispose(); pmrem.dispose();
    return rt.texture;
  } catch {
    const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
    const rt = pmrem.fromScene(new RoomEnvironment(), 0.04);
    pmrem.dispose();
    if (onProgress) onProgress(1);
    return rt.texture;
  }
}

// GLB model. Returns the glTF result ({ scene, animations }); the caller owns disposal.
export async function loadGLB(url, onProgress) {
  const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
  const buf = await fetchBuffer(url, onProgress);
  const base = url.slice(0, url.lastIndexOf('/') + 1);
  return new Promise((resolve, reject) => new GLTFLoader().parse(buf, base, resolve, reject));
}

// Texture helper: colour maps are sRGB, data maps (normal, roughness, ao) stay linear.
export function loadTexture(url, { srgb = true, repeat = 1 } = {}) {
  return new Promise((resolve, reject) => {
    new TextureLoader().load(url, (t) => {
      if (srgb) t.colorSpace = SRGBColorSpace;
      t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(repeat, repeat);
      t.anisotropy = 4;
      resolve(t);
    }, undefined, reject);
  });
}

// Load several assets and report one combined 0..1 progress. Each task is (report) => Promise.
export function loadAll(tasks, onProgress) {
  const p = tasks.map(() => 0);
  const report = (i) => (f) => { p[i] = f; if (onProgress) onProgress(p.reduce((a, b) => a + b, 0) / p.length); };
  return Promise.all(tasks.map((t, i) => t(report(i)).then((r) => { report(i)(1); return r; })));
}
