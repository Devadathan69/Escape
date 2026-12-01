import { createServer } from 'node:http'
import { createReadStream, existsSync } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { parseByteRange } from '../lib/byte-range.mjs'

const base = resolve('out')
const port = Number(process.env.PORT ?? process.argv[2] ?? 3000)
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.wav': 'audio/wav',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.jpg': 'image/jpeg',
}
if (!existsSync(resolve(base, 'index.html'))) {
  console.error('Build the game with pnpm build first.')
  process.exit(1)
}
createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  try {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
    let file = resolve(base, '.' + path)
    if (file !== base && !file.startsWith(base + sep)) {
      res.writeHead(404).end()
      return
    }
    if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html')
    const info = await stat(file)
    const range = parseByteRange(req.headers.range, info.size)
    if (range === null) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + info.size }).end()
      return
    }
    res.writeHead(range ? 206 : 200, {
      'Content-Type': mime[extname(file)] ?? 'application/octet-stream',
      'Content-Length': range ? range.end - range.start + 1 : info.size,
      'Accept-Ranges': 'bytes',
      ...(range ? { 'Content-Range': 'bytes ' + range.start + '-' + range.end + '/' + info.size } : {}),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': file.includes(sep + 'chunks' + sep) ? 'public, max-age=31536000, immutable' : 'no-cache',
    })
    if (req.method === 'HEAD') res.end()
    else
      createReadStream(file, range)
        .on('error', () => res.destroy())
        .pipe(res)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port, '127.0.0.1', () => console.log('ESCAPE.EXE is running at http://localhost:' + port))
