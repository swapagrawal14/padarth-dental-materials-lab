// Renders the ten Set icons to media/icons/set1.png ... set10.png (192x192) from scripts/icons-art.mjs.
// Playwright is not a repo dependency. Point PW_DIR at any folder that has `playwright` installed:
//   PW_DIR=/projects/sandbox/.pw node scripts/make-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { SETS, svgFor } from './icons-art.mjs';

const pwDir = resolve(process.env.PW_DIR || '.pw');
const { chromium } = createRequire(join(pwDir, 'package.json'))('playwright');
const out = resolve('media/icons');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 96, height: 96 }, deviceScaleFactor: 2 });
for (const set of SETS) {
  await page.setContent(`<body style="margin:0;background:transparent">${svgFor(set)}</body>`);
  const buf = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: 96, height: 96 } });
  writeFileSync(join(out, `set${set[0]}.png`), buf);
}
await browser.close();
console.log(`wrote ${SETS.length} icons to media/icons`);
