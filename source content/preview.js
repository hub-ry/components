import { createBackground } from './backgrounds/render.js'
import { variants } from './backgrounds/variants.js'

const renderer = createBackground(document.querySelector('#proof'))
let running = !matchMedia('(prefers-reduced-motion: reduce)').matches
const select = document.querySelector('#background')
variants.forEach(([name],i)=>select.add(new Option(String(i+1).padStart(2,'0')+' / '+name,i)))
async function choose(n){
  if (!Number.isInteger(n)) n=9
  n=(n+variants.length)%variants.length
  select.selectedIndex=n
  const url=new URL(location.href)
  url.searchParams.set('bg',n+1)
  history.replaceState(null,'',url)
  await renderer?.show(n)
  if (select.selectedIndex === n) document.title = variants[n][0]+' / Ryan'
}
choose(Math.max(0,(Number(new URL(location.href).searchParams.get('bg'))||10)-1))
select.onchange=()=>choose(select.selectedIndex)
document.querySelector('#prev').onclick=()=>choose(select.selectedIndex-1)
document.querySelector('#next').onclick=()=>choose(select.selectedIndex+1)
document.querySelector('#hide').onclick=e=>{
  e.target.textContent=document.body.classList.toggle('clear')?'Show site':'Hide site'
}
window.onkeydown=e=>{
  if(e.target instanceof HTMLSelectElement || e.metaKey || e.altKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')choose(select.selectedIndex+(e.key==='ArrowRight'?1:-1))
}
const pause=document.querySelector('#pause')
pause.textContent=running?'Pause':'Play'
pause.onclick=()=>{
  running=!running
  pause.textContent=running?'Pause':'Play'
  renderer?.play(running)
}
renderer?.play(running)

const layout = document.querySelector('#layout')
layout.value = new URL(location.href).searchParams.get('layout') || (select.value === '2' ? 'plain' : 'light')
if (!layout.value) layout.value = 'light'
function applyLayout() {
  const light = layout.value === 'light'
  document.body.dataset.style = light ? 'plain' : layout.value
  document.body.dataset.tone = light ? 'light' : 'dark'
  const url = new URL(location.href)
  url.searchParams.set('layout',layout.value)
  history.replaceState(null,'',url)
}
layout.onchange = applyLayout
applyLayout()

const main = document.querySelector('main')
const home = main.innerHTML
function navigate() {
  const pages = {
    blog: '<h2>Blog</h2><p>Hello World!</p>',
    projects: '<h2>Backgrounds</h2><p>Use the arrow keys to browse all 37 backgrounds.</p>',
    about: '<h2>About</h2><p>These are the backgrounds and page layouts from <a href="https://github.com/hub-ry/ryhubdev2">Ryan’s website</a>.</p>',
  }
  const page = location.hash.slice(1)
  main.innerHTML = Object.hasOwn(pages, page) ? pages[page] : home
}
window.addEventListener('hashchange',navigate)
navigate()
