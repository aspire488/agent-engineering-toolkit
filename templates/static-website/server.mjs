import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('./public', import.meta.url)));
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

export const server = createServer(async (req, res) => {
  const end = (code, msg) => res.writeHead(code, { 'content-type': 'text/plain' }).end(msg);
  let path;
  try { path = decodeURIComponent(req.url.split(/[?#]/)[0]); } catch { return end(400, 'Bad request'); }
  if (path.includes('\0')) return end(400, 'Bad request');
  if (path.endsWith('/')) path += 'index.html';
  const file = resolve(join(root, path));
  if (!file.startsWith(root + sep)) return end(403, 'Forbidden'); // blocks ../ traversal
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { end(404, 'Not found'); }
});

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = process.env.PORT ?? 3000;
  server.listen(port, () => console.log(`http://localhost:${port}`));
}
