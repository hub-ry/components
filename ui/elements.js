// Generated from registry/*.js by scripts/build-registry.mjs
(() => {
  const base = new URL('../source content/backgrounds/', document.currentScript.src)
  const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  class Plaster extends HTMLElement {
    async connectedCallback() {
      const canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      this.replaceChildren(canvas)
      const controller = this.controller = new AbortController()
      const { signal } = controller
      const offline = location.protocol === 'file:'
      const crossOrigin = Boolean(document.currentScript) && new URL(document.currentScript.src).origin !== location.origin
      const useEmbedded = (offline || crossOrigin) && Boolean(window.ryOfflineBackground)
      if (offline && !window.ryOfflineBackground) return
      try {
        const mod = useEmbedded ? null : await import(new URL('render.js', base))
        const createBackground = useEmbedded ? window.ryOfflineBackground : mod.createBackground
        if (signal.aborted) return
        const background = createBackground(canvas)
        if (!background) return
        signal.addEventListener('abort', () => background.destroy())

        let idx = 9
        const variantAttr = (this.getAttribute('variant') || '').trim().toLowerCase()
        if (variantAttr === 'ash-aperture') idx = 16
        else if (variantAttr && !useEmbedded) {
          const { variants } = await import(new URL('variants.js', base))
          const found = variants.findIndex(([name]) => slug(name) === variantAttr)
          if (found >= 0) idx = found
        }
        await background.show(idx)
        if (signal.aborted) return

        const motion = matchMedia('(prefers-reduced-motion: reduce)')
        const update = () => background.play(!motion.matches && !document.hidden)
        motion.addEventListener('change', update, { signal })
        document.addEventListener('visibilitychange', update, { signal })
        update()
      } catch (error) {
        controller.abort()
        canvas.remove()
        console.warn('Using the plain paper background', error)
      }
    }
    disconnectedCallback() { this.controller?.abort() }
  }

  if (!customElements.get('ry-plaster')) customElements.define('ry-plaster', Plaster)
})()

(() => {
  class Lemon extends HTMLElement {
    connectedCallback() {
      this.setAttribute('aria-hidden', 'true')
      this.innerHTML = `<svg viewBox="0 0 56 47" fill="none" stroke="#252316" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M31 16Q28 3 13 4Q17 16 31 16Z" fill="#75a44b"/>
        <path d="M30 16Q31 6 44 3Q42 14 30 16Z" fill="#4e843a"/>
        <path d="M6 28C11 15 24 11 37 14C44 16 47 13 49 17Q49 20 50 22C56 34 36 47 19 43Q12 42 8 39C-1 39 3 33 6 28Z" fill="#ffdf32"/>
        <path d="M11 27Q13 23 18 21" stroke="#fff9c0" stroke-width="3"/>
        <path d="M24 28v2" stroke-width="3"/>
        <path class="eye" d="M37 26v2" stroke-width="3"/>
        <path class="smile" d="M28 32q3 4 6-1"/>
        <circle class="o" cx="31" cy="32" r="1.8" fill="#252316"/>
        <path d="M18 33h3m19-3h3" stroke="#ee9061" stroke-width="2.6"/>
      </svg>`
    }
  }
  if (!customElements.get('lemon-mark')) customElements.define('lemon-mark', Lemon)
})()
