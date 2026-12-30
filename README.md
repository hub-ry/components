# components

Framework-free Plain HTML component registry, WebGL photographic backgrounds, and agent skill for Ryan Hubbart's sites. Code is copied directly into each project - no runtime npm dependency or build lock-in.

## Structure

- `registry/` - Source CSS, Web Components, and `catalog.json` metadata.
- `r/` - Generated static JSON registry (`r/index.json`, `r/<name>.json`, `r/plain.css`) for direct copy/fetch installs.
- `skill/SKILL.md` - Agent skill teaching Claude Code, Codex, and Gemini the tokens, components, and visual rules.
- `ui/` - Combined `plain.css` + `elements.js`, standalone `example.html`, and the `install.mjs` CLI.
- `source content/` - Original 37 WebGL 2 photographic backgrounds, source photos, and layout studies (kept intact).

## Install into a site

```sh
# List all components
node ui/install.mjs --list

# Install the full default bundle (plain.css + elements.js + plaster assets + offline.js)
node ui/install.mjs /path/to/site

# Install only specific components (resolves `requires` automatically)
node ui/install.mjs /path/to/site theme page-header rack spread metrics-table
```

## For coding agents

Copy [`skill/SKILL.md`](skill/SKILL.md) into your agent's skills directory, or point your agent at `https://raw.githubusercontent.com/hub-ry/components/main/r/index.json`.

## Development & verification

```sh
npm run build    # Rebuild r/*.json, ui/plain.css, and ui/elements.js from registry/
npm test         # Run node:test suite (sync check, dependency graph, install smoke tests)
npm run verify   # Build + verify registry is fresh and all tests pass
```
