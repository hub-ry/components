# Plain light components

Run `node ui/install.mjs /path/to/site` from the repository root. The installer copies the two shared files and the assets for Raking Plaster. It leaves the gallery alone. Run it again to refresh those files.

Open [example.html](example.html) for the markup. Use the stylesheet and deferred classic script together. There is no framework or package dependency.

- `.ry-light` sets a light color scheme. `.ry-page` defaults to Ryan’s 565px reading width. Override `--column-width` for a catalog.
- `.ry-head` uses a left-aligned title and inline navigation. Set `aria-current="page"` on the active link.
- `<ry-plaster>` loads the gallery renderer and photo 3827 over HTTP. It stops moving in hidden tabs and with reduced motion. Without WebGL or on file URLs it uses the solid background.
- `<lemon-mark>` is decorative. Set `pose` to 0, 1 or 2 for the smile, wink or surprised expression.
- `.ry-rack` lays out figures with equal photo areas, captions and prices. Set `--columns` on the parent for a different count. Put the link on the photo and keep controls outside it.

For optional offline WebGL previews, the installer produces `ui/offline.js`. Load it before `elements.js` only on file URLs. It bundles the same fragment shader and photo so opening the site directly does not require local fetch permissions.

Use `<ry-plaster variant="ash-aperture"></ry-plaster>` for Ash Aperture. Both light variants use photo 3827.
