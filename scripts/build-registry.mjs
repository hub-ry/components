import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const catalog = JSON.parse(await readFile(resolve(root, 'registry/catalog.json'), 'utf8'))
const outDir = resolve(root, 'r')

await rm(outDir, { recursive: true, force: true })
await mkdir(outDir, { recursive: true })

const cssChunks = []
const jsChunks = []
const indexItems = []

for (const item of catalog.items) {
  const files = []
  for (const f of item.files) {
    const content = await readFile(resolve(root, f.src), 'utf8')
    files.push({ path: f.dest, content })
    if (f.src.endsWith('.css')) cssChunks.push(content.trimEnd())
    if (f.src.endsWith('.js')) jsChunks.push(content.trimEnd())
  }

  const payload = {
    name: item.name,
    title: item.title,
    description: item.description,
    requires: item.requires,
    dependencies: [],
    files,
    assets: item.assets,
  }
  await writeFile(resolve(outDir, `${item.name}.json`), JSON.stringify(payload, null, 2) + '\n')

  indexItems.push({
    name: item.name,
    title: item.title,
    description: item.description,
    requires: item.requires,
    files: files.map(f => f.path),
    assets: item.assets,
  })
}

const fullCss = '/* Generated from registry/*.css by scripts/build-registry.mjs */\n' + cssChunks.join('\n\n') + '\n'
const fullJs = '// Generated from registry/*.js by scripts/build-registry.mjs\n' + jsChunks.join('\n\n') + '\n'

await writeFile(resolve(outDir, 'index.json'), JSON.stringify({
  schema: catalog.schema,
  repo: catalog.repo,
  items: indexItems,
}, null, 2) + '\n')
await writeFile(resolve(outDir, 'plain.css'), fullCss)
await writeFile(resolve(root, 'ui/plain.css'), fullCss)
await writeFile(resolve(root, 'ui/elements.js'), fullJs)

// Build a single self-contained cross-origin bundle (r/embed.js) so any local site can link it directly.
const readBg = file => readFile(resolve(root, 'source content/backgrounds', file), 'utf8')
const shader = await readBg('proof.frag')
const variantsSrc = (await readBg('variants.js')).replace('export const variants', 'const variants')
const photoB64 = await readFile(resolve(root, 'source content/backgrounds/photos/IMG_3827.jpg'), 'base64')
const rendererSrc = await readBg('render.js')
const start = rendererSrc.indexOf('export function createBackground')
const photoLine = "new URL('./photos/IMG_'+photos[photo], import.meta.url)"
if (start < 0 || !rendererSrc.includes(photoLine)) throw Error('Check source content/backgrounds/render.js')
const inlineBg = rendererSrc
  .slice(start)
  .replace('export function', 'function')
  .replace(photoLine, JSON.stringify('data:image/jpeg;base64,' + photoB64))
const embedJs = `// Generated cross-origin bundle by scripts/build-registry.mjs\n(() => {\nconst fragment=${JSON.stringify(shader)}\n${variantsSrc}\n${inlineBg}\nwindow.ryOfflineBackground=createBackground\n})()\n\n${fullJs}`
await writeFile(resolve(outDir, 'embed.js'), embedJs)

console.log(`Built ${indexItems.length} registry items into r/ (including r/embed.js) and refreshed ui/plain.css + ui/elements.js`)
