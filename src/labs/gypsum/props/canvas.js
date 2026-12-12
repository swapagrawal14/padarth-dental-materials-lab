import { CanvasTexture, SRGBColorSpace } from 'three';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };

// Printed label for a powder tub (wraps around the cylinder). Fictional brand and product names.
export function labelTexture({ brand, product, type, color, note }) {
  const c = mk(1024, 256), x = c.getContext('2d');
  x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, 1024, 256);
  x.fillStyle = color; x.fillRect(0, 0, 1024, 62); x.fillRect(0, 214, 1024, 42);
  x.textAlign = 'center'; x.textBaseline = 'middle';
  // The label is visible over about the front 1/3 of the wrap, so the text sits in the middle of the strip.
  const cx = 512;
  x.fillStyle = '#ffffff'; x.font = '700 30px Inter, Arial, sans-serif'; x.fillText(brand, cx, 33);
  x.fillStyle = '#243238'; x.font = '700 36px Inter, Arial, sans-serif'; x.fillText(product, cx, 100);
  x.fillStyle = color; x.font = '800 64px Inter, Arial, sans-serif'; x.fillText(type, cx, 165);
  x.fillStyle = '#ffffff'; x.font = '600 22px Inter, Arial, sans-serif'; x.fillText(note, cx, 236);
  for (const o of [-300, 300]) { x.fillStyle = color; x.globalAlpha = 0.25; x.fillRect(cx + o - 60, 82, 120, 6); x.globalAlpha = 1; }
  return tex(c);
}

// Printed ml scale for the measuring cylinder: 0..60 ml, minor mark every 2 ml, major every 10 ml.
// Vertical span of the texture equals the cylinder's height in world units (yBottom..yTop).
export function rulerTexture({ yBottom, yTop, yZero, perMl, max = 60 }) {
  const H = 1024, c = mk(256, H), x = c.getContext('2d');
  const span = yTop - yBottom;
  x.clearRect(0, 0, 256, H);
  x.fillStyle = '#18323a'; x.strokeStyle = '#18323a'; x.textAlign = 'right'; x.textBaseline = 'middle'; x.font = '600 22px Inter, Arial, sans-serif';
  for (let ml = 0; ml <= max; ml += 2) {
    const y = H - ((yZero + ml * perMl - yBottom) / span) * H;
    const major = ml % 10 === 0, mid = ml % 5 === 0;
    const len = major ? 110 : mid ? 70 : 46;
    x.lineWidth = major ? 4 : 3;
    x.beginPath(); x.moveTo(256 - 24, y); x.lineTo(256 - 24 - len, y); x.stroke();
    if (major) x.fillText(String(ml), 256 - 24 - len - 10, y);
  }
  x.textAlign = 'left'; x.font = '700 24px Inter, Arial, sans-serif'; x.fillText('ml', 30, H - ((yZero + 66 * perMl - yBottom) / span) * H);
  return tex(c);
}

// Soft dark blob used as a contact shadow under a prop.
export function blobTexture() {
  const c = mk(128, 128), x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(20,28,30,0.85)'); g.addColorStop(0.5, 'rgba(20,28,30,0.35)'); g.addColorStop(1, 'rgba(20,28,30,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

// Soft, out-of-focus lab wall with a bright window, a shelf and a cabinet. Drawn small and scaled up to blur it.
export function wallTexture() {
  const s = mk(160, 80), x = s.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 80);
  g.addColorStop(0, '#dfe6e4'); g.addColorStop(1, '#c4cfcd');
  x.fillStyle = g; x.fillRect(0, 0, 160, 80);
  x.fillStyle = '#fbfdfa'; x.fillRect(18, 8, 54, 40);          // window
  x.fillStyle = '#c9d4d2'; x.fillRect(44, 8, 2, 40); x.fillRect(18, 27, 54, 2);
  x.fillStyle = '#9fb3b4'; x.fillRect(96, 22, 50, 3);           // shelf
  x.fillStyle = '#b9c8c6'; x.fillRect(100, 10, 7, 12); x.fillStyle = '#8fb0b5'; x.fillRect(110, 13, 6, 9); x.fillStyle = '#c9b79a'; x.fillRect(120, 11, 8, 11); x.fillStyle = '#aebfbd'; x.fillRect(132, 14, 8, 8);
  x.fillStyle = '#a9bab9'; x.fillRect(90, 52, 70, 28);          // cabinet
  const c = mk(1024, 512), cx = c.getContext('2d');
  cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
  cx.drawImage(s, 0, 0, 1024, 512);
  return tex(c);
}
