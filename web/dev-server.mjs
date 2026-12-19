import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const ctx = await esbuild.context({
  entryPoints: ['src/main.tsx'],
  bundle: true,
  outfile: 'public/bundle.js',
  sourcemap: true,
  loader: { '.tsx': 'tsx', '.ts': 'ts' },
});
await ctx.watch();

const server = http.createServer(async (req, res) => {
  const url = req.url || '/';

  // Proxy /api requests to backend on localhost:4000
  if (url.startsWith('/api')) {
    const proxyReq = http.request(
      `http://localhost:4000${url}`,
      { method: req.method, headers: req.headers },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
        proxyRes.pipe(res);
      },
    );
    proxyReq.on('error', () => {
      res.writeHead(502);
      res.end('Backend unavailable');
    });
    req.pipe(proxyReq);
    return;
  }

  const filePath = path.join('public', url === '/' ? 'index.html' : url);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const mime =
      ext === '.html'
        ? 'text/html'
        : ext === '.js' || ext === '.mjs'
          ? 'application/javascript'
          : ext === '.css'
            ? 'text/css'
            : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': mime });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/html' });
  fs.createReadStream(path.join('public', 'index.html')).pipe(res);
});

server.listen(3001, () => {
  console.log('Bhakti Web App running at http://localhost:3001');
});
