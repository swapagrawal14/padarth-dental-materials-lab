import * as esbuild from 'esbuild';
import { rmSync, mkdirSync, cpSync } from 'node:fs';

const common = { bundle: true, minify: true, target: 'es2020', legalComments: 'none', logLevel: 'warning' };

// 1) src/main.js -> app.js (entry) + chunks/*.js (lazy: Three.js, hero, labs), src/styles/main.css -> app.css.
// ES modules with code splitting: the home and atlas routes never fetch the lab chunks.
// Fonts stay as url(fonts/...) so they are served from the self-hosted fonts/ folder.
const js = { ...common, entryPoints: { app: 'src/main.js' }, format: 'esm', splitting: true, outdir: '.', chunkNames: 'chunks/[name]-[hash]' };
const css = { ...common, entryPoints: ['src/styles/main.css'], outfile: 'app.css', external: ['*.woff2', 'media/*'] };
rmSync('chunks', { recursive: true, force: true });
await esbuild.build(js);
await esbuild.build(css);

// 2) copy the static site into public/ (Vercel's output directory). media/ holds models, textures, sounds, icons, env.
rmSync('public', { recursive: true, force: true });
mkdirSync('public');
for (const f of ['index.html', 'manifest.webmanifest', 'app.js', 'app.css', 'chunks', 'fonts', 'media']) cpSync(f, `public/${f}`, { recursive: true });
console.log('built app.js + chunks/ + app.css -> public/');

// 3) dev server: node build.mjs --serve  (serves the repo root, rebuild with npm run build)
if (process.argv.includes('--serve')) {
  const ctx = await esbuild.context({ ...js, minify: false });
  const cssCtx = await esbuild.context({ ...css, minify: false });
  await ctx.watch(); await cssCtx.watch();
  const { host, port } = await ctx.serve({ servedir: '.', port: 8000 });
  console.log(`dev server: http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
}
