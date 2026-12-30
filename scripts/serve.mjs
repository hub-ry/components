import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(new URL('../', import.meta.url)))

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.frag': 'text/plain; charset=utf-8',
  '.glsl': 'text/plain; charset=utf-8',
}

export function createComponentsServer() {
  return http.createServer(async (req, res) => {
    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Cache-Control': 'no-cache',
    }
    if (req.method === 'OPTIONS') {
      res.writeHead(204, cors)
      return res.end()
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, cors)
      return res.end('Method Not Allowed')
    }

    let pathname = '/'
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname)
    } catch {
      res.writeHead(400, cors)
      return res.end('Bad Request')
    }

    if (pathname.split(/[\\/]/).includes('..')) {
      res.writeHead(403, cors)
      return res.end('Forbidden')
    }
    const rel = pathname === '/' ? 'ui/example.html' : pathname.replace(/^\/+/, '')
    const allowedPrefixes = ['r/', 'ui/', 'skill/', 'source content/']
    if (!allowedPrefixes.some(p => rel.startsWith(p))) {
      res.writeHead(403, cors)
      return res.end('Forbidden')
    }
    const filePath = resolve(root, rel)
    if (filePath !== root && !filePath.startsWith(root + sep)) {
      res.writeHead(403, cors)
      return res.end('Forbidden')
    }

    try {
      const info = await stat(filePath)
      if (!info.isFile()) {
        res.writeHead(404, cors)
        return res.end('Not Found')
      }
      const data = await readFile(filePath)
      const type = MIME[extname(filePath).toLowerCase()] || 'application/octet-stream'
      res.writeHead(200, { ...cors, 'Content-Type': type, 'Content-Length': data.length })
      res.end(req.method === 'HEAD' ? undefined : data)
    } catch {
      res.writeHead(404, cors)
      res.end('Not Found')
    }
  })
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 4321)
  const server = createComponentsServer()
  server.listen(port, '127.0.0.1', () => {
    console.log(`ry/components live at http://127.0.0.1:${port}/`)
    console.log(`  Stylesheet: http://127.0.0.1:${port}/r/plain.css`)
    console.log(`  Elements:   http://127.0.0.1:${port}/r/embed.js`)
    console.log(`  Registry:   http://127.0.0.1:${port}/r/index.json`)
    console.log(`  Skill:      http://127.0.0.1:${port}/skill/SKILL.md`)
  })
}
