import * as esbuild from 'esbuild';
import { rmSync, mkdirSync, cpSync } from 'node:fs';

const common = { bundle: true, minify: true, target: 'es2020', legalComments: 'none', logLevel: 'warning' };

// 1) src/main.js -> app.js, src/styles/main.css (imports every sheet in src/styles) -> app.css
// Fonts stay as url(fonts/...) so they are served from the self-hosted fonts/ folder.
await esbuild.build({ ...common, entryPoints: ['src/main.js'], format: 'iife', outfile: 'app.js' });
await esbuild.build({ ...common, entryPoints: ['src/styles/main.css'], outfile: 'app.css', external: ['*.woff2'] });

// 2) copy the static site into public/ (Vercel's output directory)
rmSync('public', { recursive: true, force: true });
mkdirSync('public');
for (const f of ['index.html', 'app.js', 'app.css', 'fonts', 'media']) cpSync(f, `public/${f}`, { recursive: true });
console.log('built app.js + app.css -> public/');

// 3) dev server: node build.mjs --serve  (serves the repo root, rebuild with npm run build)
if (process.argv.includes('--serve')) {
  const ctx = await esbuild.context({ ...common, minify: false, entryPoints: ['src/main.js'], format: 'iife', outfile: 'app.js' });
  const cssCtx = await esbuild.context({ ...common, minify: false, entryPoints: ['src/styles/main.css'], outfile: 'app.css', external: ['*.woff2'] });
  await ctx.watch(); await cssCtx.watch();
  const { host, port } = await ctx.serve({ servedir: '.', port: 8000 });
  console.log(`dev server: http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
}
