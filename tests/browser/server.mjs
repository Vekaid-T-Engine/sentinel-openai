import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../../dist/', import.meta.url));
const prefix = '/sentinel-openai/';
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
};
const publicFiles = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter(file => file.isFile())
  .map(file => join(file.parentPath, file.name));
const app = new Map();
for (const path of publicFiles) {
  const relative = path.slice(dist.length);
  if (Object.hasOwn(mime, extname(relative))) {
    app.set(prefix + relative, {
      body: await readFile(path),
      type: mime[extname(relative)],
    });
  }
}
app.set(prefix, app.get(prefix + 'index.html'));

createServer((request, response) => {
  const path = new URL(request.url, 'http://127.0.0.1:4210').pathname;
  const headers = { 'Cache-Control': 'no-store' };
  if (request.method !== 'GET') {
    response.writeHead(405, headers).end();
  } else if (path === '/health' || path === '/network-probe') {
    response.writeHead(200, headers).end('CI origin reachable');
  } else if (app.has(path)) {
    const { body, type } = app.get(path);
    response.writeHead(200, { ...headers, 'Content-Type': type }).end(body);
  } else {
    response.writeHead(404, headers).end();
  }
}).listen(4210, '127.0.0.1');
