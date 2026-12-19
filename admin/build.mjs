import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

fs.mkdirSync('dist', { recursive: true });
const indexSrc = path.join('public', 'index.html');
if (fs.existsSync(indexSrc)) {
  fs.copyFileSync(indexSrc, path.join('dist', 'index.html'));
}

await esbuild.build({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outfile: 'dist/bundle.js',
  minify: true,
  sourcemap: true,
  loader: { '.tsx': 'tsx', '.ts': 'ts', '.css': 'css' },
});
