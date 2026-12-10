// Static server for the app's web export, with the SPA fallback expo-router needs. Usage: node serve.mjs <dir> <port>
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const [dir, port = '4173'] = process.argv.slice(2);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.svg': 'image/svg+xml', '.wav': 'audio/wav' };
createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(dir, path);
  let body = await readFile(file).catch(() => null);
  if (!body) body = await readFile((file = join(dir, 'index.html')));
  // viewport-fit=cover, as on the phone: without it env(safe-area-inset-*) stays 0 and the safe areas are ignored.
  if (file.endsWith('index.html')) body = body.toString().replace('shrink-to-fit=no', 'shrink-to-fit=no, viewport-fit=cover');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(body);
}).listen(Number(port), () => console.log(`serving ${dir} on ${port}`));
