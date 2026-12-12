// Builds an animated GIF from a folder of PNG frames. No dependencies (node:zlib only).
//   node scripts/make-gif.mjs <frames-dir> <out.gif> [--width 360] [--delay 12] [--every 1] [--skip 0] [--colors 128]
// Used for docs/media/lab-demo.gif: frames are canvas captures taken with Playwright (see PR notes).
// Palette: one global median-cut palette. Unchanged pixels become transparent between frames to keep the file small.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';

const [dir, out, ...rest] = process.argv.slice(2);
if (!dir || !out) { console.error('usage: make-gif.mjs <frames-dir> <out.gif> [--width N] [--delay cs] [--every N] [--skip N] [--colors N]'); process.exit(1); }
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i >= 0 ? Number(rest[i + 1]) : d; };
const WIDTH = opt('width', 360), DELAY = opt('delay', 12), EVERY = opt('every', 1), SKIP = opt('skip', 0), COLORS = opt('colors', 128);

function decodePng(buf) {
  let p = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; if (d[8] !== 8 || d[12] !== 0) throw new Error('need 8-bit non-interlaced PNG'); }
    else if (type === 'IDAT') idat.push(d);
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : ct === 2 ? 3 : 0; if (!bpp) throw new Error('need RGB or RGBA PNG');
  const raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? px[dst + i - bpp] : 0, b = y ? px[dst - stride + i] : 0, c = i >= bpp && y ? px[dst - stride + i - bpp] : 0;
      let v = raw[src + i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[dst + i] = v & 255;
    }
  }
  const rgb = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) { rgb[i * 3] = px[i * bpp]; rgb[i * 3 + 1] = px[i * bpp + 1]; rgb[i * 3 + 2] = px[i * bpp + 2]; }
  return { w, h, rgb };
}

function resize({ w, h, rgb }, nw) {
  const nh = Math.round(h * nw / w), o = new Uint8Array(nw * nh * 3);
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const x0 = Math.floor(x * w / nw), x1 = Math.max(x0 + 1, Math.floor((x + 1) * w / nw)), y0 = Math.floor(y * h / nh), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h / nh));
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = (yy * w + xx) * 3; r += rgb[i]; g += rgb[i + 1]; b += rgb[i + 2]; n++; }
    const j = (y * nw + x) * 3; o[j] = r / n; o[j + 1] = g / n; o[j + 2] = b / n;
  }
  return { w: nw, h: nh, rgb: o };
}

function medianCut(samples, k) { // samples: array of [r,g,b]
  let boxes = [samples];
  while (boxes.length < k) {
    let bi = -1, bs = 1;
    boxes.forEach((bx, i) => { if (bx.length > bs) { bs = bx.length; bi = i; } });
    if (bi < 0) break;
    const bx = boxes[bi]; const rg = [0, 1, 2].map((c) => { let lo = 255, hi = 0; for (const s of bx) { if (s[c] < lo) lo = s[c]; if (s[c] > hi) hi = s[c]; } return hi - lo; });
    const c = rg.indexOf(Math.max(...rg)); bx.sort((a, b) => a[c] - b[c]);
    const m = bx.length >> 1; boxes.splice(bi, 1, bx.slice(0, m), bx.slice(m));
  }
  return boxes.map((bx) => [0, 1, 2].map((c) => Math.round(bx.reduce((s, p) => s + p[c], 0) / bx.length)));
}

function lzw(idx, minBits) {
  const clear = 1 << minBits, end = clear + 1; const bytes = []; let bits = 0, nb = 0;
  const put = (code, size) => { bits |= code << nb; nb += size; while (nb >= 8) { bytes.push(bits & 255); bits >>= 8; nb -= 8; } };
  let size = minBits + 1, next = end + 1, dict = new Map(); put(clear, size);
  let cur = idx[0];
  for (let i = 1; i < idx.length; i++) {
    const k = (cur << 8) | idx[i], hit = dict.get(k);
    if (hit !== undefined) { cur = hit; continue; }
    put(cur, size);
    if (next < 4096) { dict.set(k, next++); if (next > (1 << size) && size < 12) size++; }
    else { put(clear, size); dict = new Map(); size = minBits + 1; next = end + 1; }
    cur = idx[i];
  }
  put(cur, size); put(end, size); if (nb) bytes.push(bits & 255);
  return bytes;
}

const files = readdirSync(dir).filter((f) => f.endsWith('.png')).sort().slice(SKIP).filter((_, i) => i % EVERY === 0);
const frames = files.map((f) => resize(decodePng(readFileSync(join(dir, f))), WIDTH));
const { w, h } = frames[0];
const samples = []; frames.forEach((f, fi) => { for (let i = 0; i < f.w * f.h; i += 7) samples.push([f.rgb[i * 3], f.rgb[i * 3 + 1], f.rgb[i * 3 + 2]]); });
const pal = medianCut(samples, COLORS - 1); // last slot is the transparent index
const T = pal.length; const bitsNeeded = Math.max(2, Math.ceil(Math.log2(T + 1))); const tableSize = 1 << bitsNeeded;
const cache = new Map();
const nearest = (r, g, b) => { const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2); let v = cache.get(key); if (v !== undefined) return v; let bd = 1e9; v = 0; for (let i = 0; i < pal.length; i++) { const d = (pal[i][0] - r) ** 2 + (pal[i][1] - g) ** 2 + (pal[i][2] - b) ** 2; if (d < bd) { bd = d; v = i; } } cache.set(key, v); return v; };

const o = [];
const u16 = (v) => o.push(v & 255, v >> 8);
o.push(...Buffer.from('GIF89a')); u16(w); u16(h); o.push(0x80 | (bitsNeeded - 1), 0, 0);
for (let i = 0; i < tableSize; i++) o.push(...(pal[i] || [0, 0, 0]));
o.push(0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0);
let prev = null;
frames.forEach((f, fi) => {
  const idx = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) idx[i] = nearest(f.rgb[i * 3], f.rgb[i * 3 + 1], f.rgb[i * 3 + 2]);
  const px = idx.slice();
  if (prev) for (let i = 0; i < w * h; i++) { const a = prev[i], b = idx[i]; const d = (pal[a][0] - pal[b][0]) ** 2 + (pal[a][1] - pal[b][1]) ** 2 + (pal[a][2] - pal[b][2]) ** 2; if (a === b || d < 60) px[i] = T; }
  // keep the "previous" as what the viewer sees: unchanged pixels keep their old value
  const seen = prev ? prev.slice() : idx.slice(); for (let i = 0; i < w * h; i++) if (px[i] !== T) seen[i] = px[i]; prev = seen;
  const last = fi === frames.length - 1;
  o.push(0x21, 0xf9, 4, 0x05, ...[(last ? DELAY * 8 : DELAY) & 255, (last ? DELAY * 8 : DELAY) >> 8], T, 0);
  o.push(0x2c); u16(0); u16(0); u16(w); u16(h); o.push(0);
  o.push(bitsNeeded); const data = lzw(px, bitsNeeded);
  for (let i = 0; i < data.length; i += 255) { const c = data.slice(i, i + 255); o.push(c.length, ...c); }
  o.push(0);
});
o.push(0x3b);
writeFileSync(out, Buffer.from(o));
console.log(`${frames.length} frames, ${w}x${h}, ${COLORS} colours, ${(o.length / 1048576).toFixed(2)} MB -> ${out}`);
