import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
const mime = {
  '.js': 'text/javascript',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
}
createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (path.endsWith('/')) path += 'index.html'
    const file = resolve('.' + path)
    if (
      !file.startsWith(process.cwd() + sep) ||
      !mime[extname(file)] ||
      path.includes('node_modules')
    )
      throw Error()
    const data = await readFile(file)
    res
      .writeHead(200, {
        'Content-Type': mime[extname(file)],
        'Cache-Control': 'no-store',
      })
      .end(data)
  } catch {
    res.writeHead(404).end()
  }
}).listen(4826, '127.0.0.1', () => console.log('http://127.0.0.1:4826/'))
