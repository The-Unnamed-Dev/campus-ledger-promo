// 一次打包、批量渲染静帧，用来逐段检查画面。
// 用法：node scripts/stills.mjs 3.3 10.2 25 ...
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const outDir = resolve(root, 'out/stills');
mkdirSync(outDir, { recursive: true });

const times = process.argv.slice(2).map(Number);
const fps = 30;

const serveUrl = await bundle({ entryPoint: resolve(root, 'src/index.ts'), outDir: resolve(root, 'out/bundle') });
const composition = await selectComposition({ serveUrl, id: 'Promo' });

for (const t of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(t * fps));
  const name = `t${t.toFixed(2).padStart(6, '0')}.jpg`;
  await renderStill({ composition, serveUrl, frame, output: resolve(outDir, name), imageFormat: 'jpeg', jpegQuality: 88 });
  console.log(`${t}s → ${name}`);
}
