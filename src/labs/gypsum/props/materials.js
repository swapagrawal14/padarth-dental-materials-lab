import { MeshStandardMaterial, MeshPhysicalMaterial, DoubleSide, RepeatWrapping, Vector2, Color } from 'three';

// Same-origin texture files (CC0, see CREDITS.md). Loaded lazily by scene.js and applied with applyTextures().
export const TEXTURE_FILES = {
  benchColor: ['media/textures/bench_color.webp', true],
  benchNormal: ['media/textures/bench_normal.webp', false],
  towelColor: ['media/textures/towel_color.webp', true],
  towelNormal: ['media/textures/towel_normal.webp', false],
  woodColor: ['media/textures/wood_color.webp', true],
  rubberNormal: ['media/textures/rubber_normal.webp', false],
  plasterNormal: ['media/textures/plaster_normal.webp', false],
};

// All materials. They look right without textures (flat colours + env reflections); maps are added once loaded.
export function makeMaterials(T) {
  const M = (c, o = {}) => T(new MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0, ...o }));
  const P = (o) => T(new MeshPhysicalMaterial(o));
  return {
    rubber: P({ color: 0x2b8791, roughness: 0.7, sheen: 0.6, sheenRoughness: 0.45, sheenColor: new Color(0x9fd2d6), side: DoubleSide }),
    steel: M(0xd9dde0, { roughness: 0.22, metalness: 1 }),
    trayMetal: M(0xc9ced1, { roughness: 0.34, metalness: 1 }),
    wood: M(0xc89a6a, { roughness: 0.55 }),
    handle: P({ color: 0x2f6f88, roughness: 0.4, clearcoat: 0.3 }),
    scoopPlastic: P({ color: 0xe9ecea, roughness: 0.38, clearcoat: 0.35 }),
    glass: P({ color: 0xf2fafa, roughness: 0.02, metalness: 0, transmission: 1, thickness: 0.05, ior: 1.5, attenuationColor: new Color(0xd6ecec), attenuationDistance: 1.5, depthWrite: false, side: DoubleSide, envMapIntensity: 1.2 }),
    water: P({ color: 0xa9d1e0, roughness: 0.03, transparent: true, opacity: 0.62, ior: 1.33, clearcoat: 1, clearcoatRoughness: 0.03, depthWrite: false }),
    marks: T(new MeshStandardMaterial({ transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })),
    powder: M(0xf4f1e8, { roughness: 1 }),
    jar: P({ color: 0xf1f0ea, roughness: 0.4, clearcoat: 0.25 }),
    tubLid: P({ color: 0x3a4a52, roughness: 0.45, clearcoat: 0.2, side: DoubleSide }),
    alginate: P({ color: 0xd6a3bb, roughness: 0.55, clearcoat: 0.12, sheen: 0.4, sheenColor: new Color(0xf2d0e0) }),
    alginateDeep: M(0xa8718d, { roughness: 0.7 }),
    stone: P({ color: 0xd9c47c, roughness: 0.78, sheen: 0.2, sheenColor: new Color(0xf4e6b0) }),
    vib: P({ color: 0xe4e7e3, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.2 }),
    vibRubber: M(0x1f2527, { roughness: 0.88 }),
    dark: M(0x242e32, { roughness: 0.6 }),
    hole: M(0x15191b, { roughness: 0.9 }),
    dial: M(0x3b4549, { roughness: 0.45, metalness: 0.3 }),
    rocker: M(0xc8483a, { roughness: 0.4 }),
    led: T(new MeshStandardMaterial({ color: 0x3fbf6b, emissive: 0x2bd46c, emissiveIntensity: 1.6, roughness: 0.3 })),
    cord: M(0x2a2f31, { roughness: 0.7 }),
    smear: P({ color: 0xd9b55c, roughness: 0.25, transparent: true, opacity: 0.75 }),
    lid: P({ color: 0xe7f4f4, roughness: 0.06, transparent: true, opacity: 0.32, clearcoat: 1, depthWrite: false }),
    bubble: P({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.7, clearcoat: 1 }),
    steam: T(new MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 1, depthWrite: false })),
    // The mix: updated live from mixState (consistency, gloss, heat) by scene.paint().
    mix: P({ color: 0xe9e6dc, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: 0.1, emissive: 0xff7a30, emissiveIntensity: 0 }),
    bench: P({ color: 0xffffff, roughness: 0.42, clearcoat: 0.18, clearcoatRoughness: 0.35 }),
    towel: M(0xd2eaec, { roughness: 1, side: DoubleSide, emissive: 0x2a3a3c, emissiveIntensity: 0.25 }),
  };
}

const rep = (t, x, y = x, rot = 0) => {
  if (!t) return null;
  t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(x, y);
  if (rot) { t.center.set(0.5, 0.5); t.rotation = rot; }
  return t;
};

// tex: { name: Texture | null }. Missing textures are skipped, so a failed download only costs detail.
export function applyTextures(mat, tex) {
  const set = (m, k, t) => { if (t) { m[k] = t; m.needsUpdate = true; } };
  set(mat.bench, 'map', rep(tex.benchColor, 3));
  set(mat.bench, 'normalMap', rep(tex.benchNormal, 3));
  mat.bench.normalScale = new Vector2(0.5, 0.5);
  set(mat.towel, 'map', rep(tex.towelColor, 3));
  set(mat.towel, 'normalMap', rep(tex.towelNormal, 3)); mat.towel.normalScale = new Vector2(0.5, 0.5);
  set(mat.wood, 'map', rep(tex.woodColor, 1, 1, Math.PI / 2));
  mat.wood.color.set(0xffffff);
  set(mat.rubber, 'normalMap', rep(tex.rubberNormal, 10, 4));
  mat.rubber.normalScale = new Vector2(0.35, 0.35);
  set(mat.vibRubber, 'normalMap', rep(tex.rubberNormal, 4));
  set(mat.powder, 'normalMap', rep(tex.plasterNormal, 3, 2));
  mat.powder.normalScale = new Vector2(1.4, 1.4);
  set(mat.stone, 'normalMap', rep(tex.plasterNormal, 2));
  mat.stone.normalScale = new Vector2(0.5, 0.5);
}
