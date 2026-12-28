import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
const root = new URL('../dist/', import.meta.url).pathname;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain', '.woff2': 'font/woff2', '.png': 'image/png' };
const sec = async () => Object.fromEntries((await readFile(join(decodeURIComponent(root), '_headers'), 'utf8')).split('\n').filter(l => l.startsWith('  ')).map(l => [l.slice(2, l.indexOf(':')), l.slice(l.indexOf(':') + 2)]));
const port = Number(process.env.PORT || 4173);
http.createServer(async (q, r) => {
  let p;
  try { p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)); } catch { r.writeHead(400); return r.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const h = await sec().catch(() => ({}));
  try { const b = await readFile(join(decodeURIComponent(root), p)); r.writeHead(200, { ...h, 'content-type': types[extname(p)] || 'application/octet-stream' }); r.end(b); }
  catch { r.writeHead(404, { ...h, 'content-type': types['.html'] }); r.end(await readFile(join(decodeURIComponent(root), '404.html'))); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
