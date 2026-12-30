import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))

test('r/index.json matches registry/catalog.json and every item JSON is fresh', async () => {
  const catalog = JSON.parse(await readFile(resolve(root, 'registry/catalog.json'), 'utf8'))
  const index = JSON.parse(await readFile(resolve(root, 'r/index.json'), 'utf8'))
  assert.equal(index.items.length, catalog.items.length)

  const names = new Set(catalog.items.map(i => i.name))
  for (const item of catalog.items) {
    for (const dep of item.requires) {
      assert.ok(names.has(dep), `Missing dependency ${dep} required by ${item.name}`)
    }
    const built = JSON.parse(await readFile(resolve(root, `r/${item.name}.json`), 'utf8'))
    assert.equal(built.name, item.name)
    assert.equal(built.files.length, item.files.length)
    for (let i = 0; i < item.files.length; i++) {
      const srcContent = await readFile(resolve(root, item.files[i].src), 'utf8')
      assert.equal(built.files[i].content, srcContent, `Stale r/${item.name}.json; run npm run build`)
    }
  }
})

test('installer --list outputs all registered components', () => {
  const out = execFileSync('node', [resolve(root, 'ui/install.mjs'), '--list'], { encoding: 'utf8' })
  for (const name of ['theme', 'page-header', 'plaster', 'rack', 'spread', 'metrics-table', 'filter-bar', 'callout', 'lemon-mark']) {
    assert.ok(out.includes(name), `Expected ${name} in --list output`)
  }
})

test('selective install resolves requires and skips unneeded assets', async () => {
  const dest = await mkdtemp(join(tmpdir(), 'ry-comp-sel-'))
  try {
    execFileSync('node', [resolve(root, 'ui/install.mjs'), dest, 'rack', 'metrics-table'])
    // theme is auto-installed via requires
    assert.ok((await stat(join(dest, 'ui/theme.css'))).isFile())
    assert.ok((await stat(join(dest, 'ui/rack.css'))).isFile())
    assert.ok((await stat(join(dest, 'ui/metrics-table.css'))).isFile())
    // plaster was not requested, so offline.js should not be generated
    await assert.rejects(() => stat(join(dest, 'ui/offline.js')))
  } finally {
    await rm(dest, { recursive: true, force: true })
  }
})

test('selective install of plaster bundles shader assets and offline.js', async () => {
  const dest = await mkdtemp(join(tmpdir(), 'ry-comp-plaster-'))
  try {
    execFileSync('node', [resolve(root, 'ui/install.mjs'), dest, 'plaster'])
    assert.ok((await stat(join(dest, 'ui/theme.css'))).isFile())
    assert.ok((await stat(join(dest, 'ui/plaster.js'))).isFile())
    assert.ok((await stat(join(dest, 'ui/offline.js'))).isFile())
    assert.ok((await stat(join(dest, 'source content/backgrounds/proof.frag'))).isFile())
  } finally {
    await rm(dest, { recursive: true, force: true })
  }
})

test('default full install remains backwards-compatible', async () => {
  const dest = await mkdtemp(join(tmpdir(), 'ry-comp-full-'))
  try {
    execFileSync('node', [resolve(root, 'ui/install.mjs'), dest])
    assert.ok((await stat(join(dest, 'ui/plain.css'))).isFile())
    assert.ok((await stat(join(dest, 'ui/elements.js'))).isFile())
    assert.ok((await stat(join(dest, 'ui/offline.js'))).isFile())
    const js = await readFile(join(dest, 'ui/elements.js'), 'utf8')
    assert.ok(js.includes('ash-aperture'))
    assert.ok(js.includes('lemon-mark'))
  } finally {
    await rm(dest, { recursive: true, force: true })
  }
})

test('skill/SKILL.md documents every component in r/index.json', async () => {
  const index = JSON.parse(await readFile(resolve(root, 'r/index.json'), 'utf8'))
  const skill = await readFile(resolve(root, 'skill/SKILL.md'), 'utf8')
  for (const item of index.items) {
    assert.ok(skill.includes(`\`${item.name}\``), `skill/SKILL.md missing component ${item.name}`)
  }
})

test('localhost server serves registry, embed.js, and SKILL.md with CORS and blocks traversal', async () => {
  const { createComponentsServer } = await import(resolve(root, 'scripts/serve.mjs'))
  const server = createComponentsServer()
  await new Promise(r => server.listen(0, '127.0.0.1', r))
  const { port } = server.address()
  const base = `http://127.0.0.1:${port}`
  try {
    for (const p of ['/r/index.json', '/r/plain.css', '/r/embed.js', '/skill/SKILL.md']) {
      const res = await fetch(base + p)
      assert.equal(res.status, 200, `Expected 200 for ${p}`)
      assert.equal(res.headers.get('access-control-allow-origin'), '*')
      assert.ok((await res.text()).length > 50)
    }
    const bad = await fetch(`${base}/package.json`)
    assert.equal(bad.status, 403)
    const trav = await new Promise((resolveReq, rejectReq) => {
      import('node:http').then(({ default: http }) => {
        http.get({ host: '127.0.0.1', port, path: '/r/..%2f..%2fetc/passwd' }, res => {
          res.resume()
          resolveReq(res.statusCode)
        }).on('error', rejectReq)
      })
    })
    assert.equal(trav, 403)
  } finally {
    await new Promise(r => server.close(r))
  }
})
