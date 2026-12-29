# Backgrounds and page layouts

From this directory run `python3 -m http.server 8080 --bind 127.0.0.1`. Open [the preview](http://127.0.0.1:8080/) in a WebGL 2 browser. No build step is needed.

- [Light theme](http://127.0.0.1:8080/?bg=10&layout=light) pairs Plain HTML with Raking Plaster.
- [Dark theme](http://127.0.0.1:8080/?bg=3&layout=plain) pairs Plain HTML with Midnight Photocopy.
- Use the arrows to browse. The URL keeps the selected layout and background. Pause stops motion and Hide site isolates the background.

## Reuse

Copy the backgrounds directory with its photos. The first 20 designs retain the final gallery numbering. Designs 21–37 recover the other first-round options. The original analog feedback experiment is separate in backgrounds/analog. It uses Vite raw imports and expects the photos at /photos/.

```js
import { createBackground } from './backgrounds/render.js'

const background = createBackground(document.querySelector('canvas'))
await background?.show(9) // zero-based Raking Plaster
background?.play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
// Call background?.destroy() when removing the canvas.
```

For the page styles, use the markup in index.html with both stylesheets in frontends-i-liked. The data-style attribute chooses plain, paper, index, night, news or original. Plain also accepts data-tone="light". The demo uses sample navigation and leaves the website's posts out.
