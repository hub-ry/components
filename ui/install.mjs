import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const args = process.argv.slice(2)
const index = JSON.parse(await readFile(resolve(root, 'r/index.json'), 'utf8'))
const byName = new Map(index.items.map(item => [item.name, item]))

if (args.includes('--list') || args.includes('-l')) {
  for (const item of index.items) {
    const req = item.requires.length ? ` (requires: ${item.requires.join(', ')})` : ''
    console.log(`${item.name.padEnd(16)} ${item.description}${req}`)
  }
  process.exit(0)
}

const destArg = args[0]
if (!destArg || destArg.startsWith('-')) {
  throw Error('Usage: node ui/install.mjs <dest> [component...]  |  node ui/install.mjs --list')
}

const requested = args.slice(1)

function resolveWithDeps(names) {
  const ordered = []
  const visiting = new Set()
  const visited = new Set()
  const visit = name => {
    if (visited.has(name)) return
    if (visiting.has(name)) throw Error(`Circular dependency at ${name}`)
    const entry = byName.get(name)
    if (!entry) throw Error(`Unknown component: ${name}. Run --list to see available components.`)
    visiting.add(name)
    for (const dep of entry.requires) visit(dep)
    visiting.delete(name)
    visited.add(name)
    ordered.push(name)
  }
  for (const name of names) visit(name)
  return ordered
}

async function writeOfflineBundle(destDir) {
  // File previews cannot fetch the shader or import a local module.
  const read = file => readFile(resolve(root, 'source content/backgrounds', file), 'utf8')
  const shader = await read('proof.frag')
  const variants = (await read('variants.js')).replace('export const variants', 'const variants')
  const photo = await readFile(resolve(root, 'source content/backgrounds/photos/IMG_3827.jpg'), 'base64')
  const renderer = await read('render.js')
  const start = renderer.indexOf('export function createBackground')
  const photoLine = "new URL('./photos/IMG_'+photos[photo], import.meta.url)"
  if (start < 0 || !renderer.includes(photoLine)) throw Error('Check the source renderer before bundling')
  const offline = renderer
    .slice(start)
    .replace('export function', 'function')
    .replace(photoLine, JSON.stringify('data:image/jpeg;base64,' + photo))
  const out = resolve(destDir, 'ui/offline.js')
  await mkdir(dirname(out), { recursive: true })
  await writeFile(out, `(() => {\nconst fragment=${JSON.stringify(shader)}\n${variants}\n${offline}\nwindow.ryOfflineBackground=createBackground\n})()\n`)
}

if (requested.length === 0) {
  // Backwards-compatible default: copy full combined bundle + plaster assets + offline preview.
  const files = [
    'ui/plain.css',
    'ui/elements.js',
    ...['render.js', 'variants.js', 'proof.frag', 'photos/IMG_3827.jpg'].map(f => 'source content/backgrounds/' + f),
  ]
  for (const file of files) {
    const dest = resolve(destArg, file)
    await mkdir(dirname(dest), { recursive: true })
    await copyFile(resolve(root, file), dest)
  }
  await writeOfflineBundle(destArg)
} else {
  const names = resolveWithDeps(requested)
  const assetSet = new Set()
  for (const name of names) {
    const item = JSON.parse(await readFile(resolve(root, `r/${name}.json`), 'utf8'))
    for (const f of item.files) {
      const dest = resolve(destArg, f.path)
      await mkdir(dirname(dest), { recursive: true })
      await writeFile(dest, f.content, 'utf8')
    }
    for (const a of item.assets || []) assetSet.add(a)
  }
  for (const asset of assetSet) {
    const dest = resolve(destArg, asset)
    await mkdir(dirname(dest), { recursive: true })
    await copyFile(resolve(root, asset), dest)
  }
  if (names.includes('plaster')) await writeOfflineBundle(destArg)
}
