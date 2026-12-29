import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve, dirname} from 'node:path'

if (!process.argv[2]) throw Error('Pass the destination directory')
const root = fileURLToPath(new URL('../', import.meta.url))
const files = ['ui/plain.css','ui/elements.js', ...['render.js','variants.js','proof.frag','photos/IMG_3827.jpg'].map(file=>'source content/backgrounds/'+file)]
for (const file of files) {
  const dest = resolve(process.argv[2], file)
  await mkdir(dirname(dest), {recursive:true})
  await copyFile(resolve(root,file), dest)
}

// File previews cannot fetch the shader or import a local module.
const read = file => readFile(resolve(root, 'source content/backgrounds', file), 'utf8')
const shader = await read('proof.frag')
const variants = (await read('variants.js')).replace('export const variants','const variants')
const photo = await readFile(resolve(root, 'source content/backgrounds/photos/IMG_3827.jpg'), 'base64')
const renderer = await read('render.js')
const start = renderer.indexOf('export function createBackground')
const photoLine = "new URL('./photos/IMG_'+photos[photo], import.meta.url)"
if (start < 0 || !renderer.includes(photoLine)) throw Error('Check the source renderer before bundling')
const offline = renderer.slice(start).replace('export function','function').replace(photoLine, JSON.stringify('data:image/jpeg;base64,'+photo))
await writeFile(resolve(process.argv[2],'ui/offline.js'),
  '(() => {\nconst fragment='+JSON.stringify(shader)+'\n'+variants+'\n'+offline+'\nwindow.ryOfflineBackground=createBackground\n})()\n')
