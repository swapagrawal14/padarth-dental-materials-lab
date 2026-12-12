// Sound and haptics. Off by default; the choice is saved in localStorage (padarth.sound).
// Sound files live in media/sounds/<name>.wav (or .ogg) and are fetched only after the user turns sound on.
const KEY = 'padarth.sound';
const EXT = 'wav';
let on = false;
try { on = localStorage.getItem(KEY) === '1'; } catch { /* storage blocked: stay off */ }

let ctx = null;
const buffers = new Map();   // name -> AudioBuffer | Promise | null (failed)

export const soundOn = () => on;

export function setSound(v) {
  on = !!v;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* ignore */ }
  document.dispatchEvent(new CustomEvent('padarth-sound', { detail: on }));
  if (on) { audio(); haptic(15); }
}

function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try { ctx = new AC(); } catch { ctx = null; }
  return ctx;
}

function buffer(name) {
  if (buffers.has(name)) return buffers.get(name);
  const c = audio();
  if (!c) return null;
  const p = fetch(`media/sounds/${encodeURIComponent(name)}.${EXT}`)
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
    .then((b) => new Promise((res, rej) => c.decodeAudioData(b, res, rej)))
    .then((buf) => { buffers.set(name, buf); return buf; })
    .catch(() => { buffers.set(name, null); return null; });
  buffers.set(name, p);
  return p;
}

// play('pour', { volume: 0.6 }). Does nothing while sound is off or the file is missing.
export async function play(name, { volume = 0.7, rate = 1 } = {}) {
  if (!on) return;
  const c = audio();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  let b = buffer(name);
  if (b && typeof b.then === 'function') b = await b;
  if (!b || !on) return;
  const src = c.createBufferSource(); const gain = c.createGain();
  src.buffer = b; src.playbackRate.value = rate; gain.gain.value = volume;
  src.connect(gain).connect(c.destination);
  src.start();
}

// haptic(30) or haptic([20, 40, 20]). Same toggle as sound; silently ignored where unsupported.
export function haptic(pattern = 20) {
  if (!on || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try { navigator.vibrate(pattern); } catch { /* ignore */ }
}
