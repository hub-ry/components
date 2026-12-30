# components

Framework-free Plain HTML component registry, WebGL photographic backgrounds, and agent skill for Ryan Hubbart's sites. Link directly on localhost during dev, or copy files into a site for deployment.

## Instant localhost link

```sh
npm run serve   # http://127.0.0.1:4321 (CORS enabled)
```

Drop into any local HTML page's `<head>`:

```html
<link rel="stylesheet" href="http://127.0.0.1:4321/r/plain.css">
<script defer src="http://127.0.0.1:4321/r/embed.js"></script>
```

## Copy into a site (for deployment)

```sh
node ui/install.mjs --list
node ui/install.mjs /path/to/site
node ui/install.mjs /path/to/site theme page-header rack spread metrics-table
```

## Structure

- `registry/` - Source CSS, Web Components, and `catalog.json`.
- `r/` - Generated static JSON registry (`r/index.json`, `r/<name>.json`, `r/plain.css`, `r/embed.js`).
- `skill/SKILL.md` - Agent skill teaching Claude Code, Codex, and Gemini your tokens, components, and rules.
- `ui/` - Combined `plain.css`, `elements.js`, `example.html`, and `install.mjs`.
- `source content/` - Original 37 WebGL 2 photographic backgrounds, photos, and layout studies (kept intact).

## Verify

```sh
npm run verify   # Rebuilds r/ + ui/ and runs node --test tests/registry.test.mjs
```
