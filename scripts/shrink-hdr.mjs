// Re-encodes a Radiance .hdr (RLE or flat) to a smaller flat RGBE file by 2x box filtering in linear light.
// usage: node scripts/shrink-hdr.mjs in.hdr out.hdr
import { readFileSync, writeFileSync } from 'node:fs';
const [inp, out] = process.argv.slice(2);
const b = readFileSync(inp);
let p = 0; const line = () => { let s = ''; while (b[p] !== 10) s += String.fromCharCode(b[p++]); p++; return s; };
let l; while ((l = line()) !== '') {}
const dims = line().split(' ');
const h = Number(dims[1]), w = Number(dims[3]);
const px = new Uint8Array(w * h * 4);
for (let y = 0; y < h; y++) {
  if (b[p] === 2 && b[p + 1] === 2 && ((b[p + 2] << 8) | b[p + 3]) === w) {
    p += 4;
    for (let c = 0; c < 4; c++) {
      let x = 0;
      while (x < w) {
        let n = b[p++];
        if (n > 128) { n -= 128; const v = b[p++]; while (n--) px[(y * w + x++) * 4 + c] = v; }
        else while (n--) px[(y * w + x++) * 4 + c] = b[p++];
      }
    }
  } else { for (let x = 0; x < w; x++) { px.set(b.subarray(p, p + 4), (y * w + x) * 4); p += 4; } }
}
const dec = (i) => { const e = px[i + 3]; const f = e ? Math.pow(2, e - 136) : 0; return [px[i] * f, px[i + 1] * f, px[i + 2] * f]; };
const nw = w >> 1, nh = h >> 1, o = Buffer.alloc(nw * nh * 4);
for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
  const s = [0, 0, 0];
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = dec(((y * 2 + dy) * w + x * 2 + dx) * 4); s[0] += c[0] / 4; s[1] += c[1] / 4; s[2] += c[2] / 4; }
  const m = Math.max(...s), i = (y * nw + x) * 4;
  if (m < 1e-32) continue;
  const e = Math.ceil(Math.log2(m) + 1e-9), f = 256 / Math.pow(2, e);
  o[i] = Math.min(255, s[0] * f); o[i + 1] = Math.min(255, s[1] * f); o[i + 2] = Math.min(255, s[2] * f); o[i + 3] = e + 128;
}
writeFileSync(out, Buffer.concat([Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${nh} +X ${nw}\n`), o]));
console.log(`${w}x${h} -> ${nw}x${nh}`);
