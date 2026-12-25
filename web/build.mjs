import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

fs.mkdirSync('dist', { recursive: true });
for (const file of ['index.html', 'styles.css', 'robots.txt', 'sitemap.xml', 'sitemap.html', 'manifest.webmanifest', 'ads.txt']) {
  const src = path.join('public', file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join('dist', file));
  }
}

const workerSrc = path.join('node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs');
if (fs.existsSync(workerSrc)) {
  fs.copyFileSync(workerSrc, path.join('dist', 'pdf.worker.v2.mjs'));
}

await esbuild.build({
  entryPoints: { bundle: 'src/main.tsx' },
  bundle: true,
  splitting: true,
  format: 'esm',
  outdir: 'dist',
  entryNames: '[name]',
  chunkNames: 'chunks/[name]-[hash]',
  minify: true,
  treeShaking: true,
  sourcemap: true,
  target: ['es2020'],
  loader: { '.tsx': 'tsx', '.ts': 'ts' },
});
