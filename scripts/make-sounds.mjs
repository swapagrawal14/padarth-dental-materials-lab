// Synthesizes the lab sound effects (mono 16-bit 22.05 kHz WAV) into media/sounds/. No samples are used.
// usage: node scripts/make-sounds.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
const SR = 22050;
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
const gen = (secs, fn) => { const n = Math.floor(secs * SR), a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = fn(i / SR, i, secs); return a; };
const env = (t, secs, a = 0.02, r = 0.1) => Math.min(1, t / a, (secs - t) / r);
const lowpass = (x, k) => { let y = 0; return x.map((v) => (y += (v - y) * k)); };
const wav = (name, a) => {
  const peak = Math.max(...a.map(Math.abs), 1e-6), n = a.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round((a[i] / peak) * 0.8 * 32767), 44 + i * 2);
  writeFileSync(`media/sounds/${name}.wav`, b);
};
mkdirSync('media/sounds', { recursive: true });

// water pour: low-passed noise with a wobbling cutoff and bubbly amplitude
{ const s = 1.8, n = gen(s, () => rnd()), f1 = lowpass(n, 0.18), f2 = lowpass(n, 0.04);
  wav('pour', gen(s, (t, i) => (f1[i] * (0.5 + 0.5 * Math.sin(t * 23)) * 0.6 + f2[i] * 1.4 * (0.7 + 0.3 * Math.sin(t * 7.3))) * env(t, s, 0.15, 0.3))); }
// spatula scrape: band-ish noise with slow rhythmic strokes
{ const s = 1.4, n = gen(s, () => rnd()), hp = n.map((v, i) => v - (i ? n[i - 1] : 0) * 0.9), lp = lowpass(hp, 0.5);
  wav('scrape', gen(s, (t, i) => lp[i] * (0.35 + 0.65 * Math.abs(Math.sin(t * Math.PI * 2.6))) * env(t, s, 0.05, 0.15))); }
// vibrator hum: 80 Hz buzz with harmonics and slight rattle
wav('hum', gen(1.2, (t, i, s) => { const f = 82 + 2 * Math.sin(t * 5); return (Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(4 * Math.PI * f * t) + 0.3 * Math.sin(6 * Math.PI * f * t) + 0.12 * rnd()) * env(t, s, 0.08, 0.12); }));
// success chime: two bell notes
wav('chime', gen(1.1, (t, i, s) => [[784, 0], [1175, 0.12]].reduce((a, [f, d]) => (t < d ? a : a + Math.sin(2 * Math.PI * f * (t - d)) * Math.exp(-(t - d) * 5) + 0.3 * Math.sin(2 * Math.PI * f * 2.76 * (t - d)) * Math.exp(-(t - d) * 9)), 0)));
// wrong buzz: low square-ish tone, short
wav('buzz', gen(0.45, (t, i, s) => { const v = Math.sin(2 * Math.PI * 140 * t) + 0.6 * Math.sin(2 * Math.PI * 210 * t); return Math.sign(v) * 0.5 * env(t, s, 0.01, 0.1) * (0.8 + 0.2 * Math.sin(t * 60)); }));
console.log('sounds written');
