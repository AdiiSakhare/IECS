import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
};
const pageFiles = JSON.parse(fs.readFileSync(path.join(root, 'js/pages.json'), 'utf8')).map(page => page.url);
const cleanRoutes = new Map(pageFiles.map(file => [file === 'index.html' ? '/' : '/' + file.slice(0, -5), file]));
const publicFiles = new Set([...pageFiles, 'robots.txt', 'sitemap.xml']);
const publicAsset = /^(?:(?:css|js)\/|assets\/(?:(?:generated|fonts|partners)\/|(?:iecs-logo|whatsapp)\.svg$))/;

http.createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }

  const file = path.resolve(root, cleanRoutes.get(pathname) ?? '.' + pathname);
  const relative = path.relative(root, file);
  if (!publicFiles.has(relative) && !publicAsset.test(relative)) {
    res.writeHead(404);
    return res.end('Not found');
  }

  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(data);
  });
}).listen(port, '0.0.0.0', () => console.log(`IECS preview: http://localhost:${port}`));
