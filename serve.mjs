// public 폴더를 보여주는 테스트용 서버. 기본은 이 PC에서만, --lan 이면 같은 와이파이에서도 열린다.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { eplInjuries } from './epl.mjs';

const ROOT = fileURLToPath(new URL('./public', import.meta.url));
const PORT = Number(process.env.PORT) || 4173;
const LAN = process.argv.includes('--lan');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

createServer(async (req, res) => {
  if (req.url === '/api/epl-injuries.json') {
    const [code, body] = await eplInjuries().then((d) => [200, d], () => [502, { error: true }]);
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(body));
    return;
  }
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    const file = normalize(join(ROOT, path === '/' ? 'index.html' : path));
    if (!file.startsWith(ROOT + sep)) throw new Error('outside root');
    const body = await readFile(file);
    const type = TYPES[extname(file)] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type + (type.startsWith('image') ? '' : '; charset=utf-8'), 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(PORT, LAN ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`이 PC:   http://localhost:${PORT}`);
  if (!LAN) return;
  for (const n of Object.values(networkInterfaces()).flat())
    if (n.family === 'IPv4' && !n.internal) console.log(`휴대폰:  http://${n.address}:${PORT}`);
});
