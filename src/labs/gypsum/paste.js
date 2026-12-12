import { Color, Vector3 } from 'three';

// Shared uniforms for every paste surface (bowl mix and poured stone). One state, patched into the materials.
// uStir: xy = stir point in the paste's local xz plane, z = stir energy. uSet 0 thin .. 1 solid. uWet = gloss 0..1.
export function createPaste(mats) {
  const u = {
    uTime: { value: 0 }, uStir: { value: new Vector3() }, uSet: { value: 0 }, uWet: { value: 1 },
    uHeat: { value: 0 }, uSwirl: { value: 0 }, uChalk: { value: new Color(0xf3efe3) },
  };

  const patch = (m) => {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
uniform float uTime; uniform float uHeat; uniform float uSet;
varying vec3 vPaste;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
vPaste = position;
// warm heat shimmer: a slow wobble of the surface that grows in the exothermic stage
transformed.y += uHeat * 0.012 * sin(position.x * 23.0 + uTime * 2.3) * cos(position.z * 19.0 - uTime * 1.9);`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform float uTime; uniform vec3 uStir; uniform float uSet; uniform float uWet; uniform float uHeat; uniform float uSwirl; uniform vec3 uChalk;
uniform mat3 normalMatrix;
varying vec3 vPaste;
float pasteH(vec2 p) {
  float r = length(p - uStir.xy);
  float ripple = sin(r * 46.0 - uTime * 9.0) * exp(-r * 3.2) * uStir.z * (1.0 - uSet) * 0.02;
  float creamy = smoothstep(0.12, 0.45, uSet) * (1.0 - smoothstep(0.75, 1.0, uSet));
  float ang = atan(p.y, p.x), rad = length(p);
  float fold = sin(ang * 3.0 + rad * 15.0 - uSwirl) * 0.5 + sin(ang * 5.0 - rad * 22.0 - uSwirl * 1.3) * 0.25;
  float chalk = smoothstep(0.7, 1.0, uSet);
  float grit = sin(p.x * 150.0 + p.y * 47.0) * sin(p.y * 163.0 - p.x * 61.0) + 0.5 * sin(p.x * 311.0 + p.y * 277.0);
  float lap = sin(p.x * 17.0 + uTime * 0.9) * sin(p.y * 13.0 - uTime * 0.7) * (1.0 - uSet) * 0.0025;
  return ripple + lap + fold * creamy * 0.034 + grit * chalk * 0.0016;
}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec2 q = vPaste.xz; float e = 0.006;
  float h0 = pasteH(q);
  vec2 g = vec2(pasteH(q + vec2(e, 0.0)) - h0, pasteH(q + vec2(0.0, e)) - h0) / e;
  normal = normalize(normal - normalMatrix * vec3(g.x, 0.0, g.y) * 2.2);
}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
{
  float chalkK = smoothstep(0.65, 1.0, uSet) * (1.0 - uWet);
  float speck = 0.5 + 0.5 * sin(vPaste.x * 220.0) * sin(vPaste.z * 190.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, uChalk * (0.94 + 0.06 * speck), chalkK * 0.75);
}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance *= 0.65 + 0.35 * sin(vPaste.x * 9.0 + vPaste.z * 7.0 + uTime * 1.6);`);
    };
    m.customProgramCacheKey = () => 'paste1';
    m.needsUpdate = true;
  };
  mats.forEach(patch);

  const st = u.uStir.value;
  let energy = 0, swirl = 0, stirring = false;
  return {
    // Position in the paste's local xz plane; held = pointer is down / spatula moving.
    stir(x, z, held) { st.x = x; st.y = z; stirring = held; if (held) energy = Math.min(1, energy + 0.15); },
    kick(x, z, amount = 0.8) { st.x = x; st.y = z; energy = Math.max(energy, amount); },
    look({ cons, gloss, heat }) { u.uSet.value = cons; u.uWet.value = gloss; u.uHeat.value = heat; },
    update(dt, t) {
      u.uTime.value = t;
      energy = Math.max(0, energy - dt * (stirring ? 0.4 : 1.1));
      st.z = energy;
      swirl += dt * (0.6 + energy * 5);
      u.uSwirl.value = swirl;
    },
    get energy() { return energy; },
  };
}
