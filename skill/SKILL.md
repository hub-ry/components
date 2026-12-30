---
name: ry-components
description: Build plain-HTML editorial websites with Ryan Hubbart's component registry, tokens, and WebGL photographic backgrounds. Use when building or restyling Ryan's personal sites, project write-ups, catalogs, or demos.
---

# ry/components

Framework-free HTML, CSS, and Web Components copied directly into a project. No Tailwind or runtime package dependency. Edit copied files freely after install.

## Setup

Registry repo: `https://github.com/hub-ry/components` (raw registry at `https://raw.githubusercontent.com/hub-ry/components/main/r/`).

1. **Local CLI install (recommended):**
   - Full bundle: `node ~/github/components/ui/install.mjs /path/to/site`
   - Selective install (resolves `requires` automatically): `node ~/github/components/ui/install.mjs /path/to/site theme page-header rack spread`
   - List all components: `node ~/github/components/ui/install.mjs --list`
2. **Direct raw JSON fetch (when the repo isn't cloned locally):**
   - Read `https://raw.githubusercontent.com/hub-ry/components/main/r/index.json`.
   - Fetch `https://raw.githubusercontent.com/hub-ry/components/main/r/<name>.json` and write each `{ path, content }` entry into the target site, plus any listed `requires` and `assets`.
   - For the all-in-one stylesheet, fetch `https://raw.githubusercontent.com/hub-ry/components/main/r/plain.css`.

Do not hand-invent new color palettes, rounded pill buttons, drop shadows, or glassmorphism cards when a component already exists in the registry.

## Components

| name | use | key class / element |
| --- | --- | --- |
| `theme` | light/dark tokens, reading column, links, footer | `.ry-light`, `.ry-dark`, `.ry-page`, `.ry-link` |
| `page-header` | left-aligned title + inline `/` nav | `.ry-head`, `aria-current="page"` |
| `plaster` | WebGL 2 photographic background (37 variants) | `<ry-plaster variant="ash-aperture">` |
| `rack` | equal 4:5 photo/clothing catalog grid | `.ry-rack`, `--columns` |
| `spread` | prose-left / proof-right editorial spread | `.ry-spread`, `.ry-spread-pair`, `.ry-spread-media` |
| `metrics-table` | tabular-nums benchmark/evaluation table | `.ry-metrics` |
| `filter-bar` | flat search/select filter bar + pagination | `.ry-filters`, `.ry-pager` |
| `callout` | flat 1px bordered note or aside | `.ry-callout` |
| `lemon-mark` | decorative inline lemon SVG | `<lemon-mark pose="0\|1\|2">` |

## Tokens & Typography

- **Light (default `.ry-light`):** Ash Aperture ground `#ebe9e4`, paper `#f3ede4`, photo surface `#fdfbf7`, ink `#1c1917`, muted `#42364f`, hairlines `#d4ccc0`, classic links `#0000ee` / visited `#191970`.
- **Dark (`.ry-dark`):** Midnight ground `#04082b`, paper `#12141a`, ink `#ece7df`, links `#7fa2ff`.
- **Type:** Body in `"Times New Roman", Times, Georgia, serif` (16-17px, `62ch` measure). Captions and headings in `Arial, sans-serif` or serif; numbers in `font-variant-numeric: tabular-nums`.
- **Reading width:** `.ry-page` defaults to `565px`; override `--column-width` (e.g. `1380px`) for multi-column catalogs or editorial spreads.

## Rules

- **No rounded cards, pill badges, drop shadows, glassmorphism, or gradient buttons.** Surfaces sit flat on `--paper` separated by `1px solid var(--rule)` hairlines.
- **No floating cursor followers or decorative animations.** `<ry-plaster>` pauses automatically on hidden tabs and `prefers-reduced-motion: reduce`.
- **Keep links obvious.** Classic blue underlined links; bold the active nav link via `aria-current="page"`.
- **Keep `source content/` intact.** The 37 WebGL background variants and 4 source photos live in `source content/backgrounds/` and should not be overwritten.
