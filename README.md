# LangProtect website

The LangProtect marketing site, built section by section from the Figma file "Home Page".

## What's here

- `index.html`: the page markup. So far it has the hero section (nav, heading, buttons, floating AI icons and the stats row).
- `styles.css`: all styles. Colors and fonts are set as CSS variables at the top.
- `script.js`: the mobile menu toggle and the jellyfish.
- `platform3d.js`: the platform section's 3D shield wheel. As you scroll, the three shields turn like a wheel, line up and the view flies through them to Guardia, Armor and Vector. It uses three.js, loaded only when the section comes near, from `assets/wheel/three-wheel.min.js` (a bundle of the parts used, built from `assets/wheel/three-entry.js` with `npx esbuild three-entry.js --bundle --minify --format=esm`). Without WebGL, or with reduced motion on, the section shows a plain layout instead.
- `timeline.js`: the timeline of each product's 4 points (Guardia, Armor, Vector). A thin line under the current point's title fills, then the next point starts; a click jumps to a point, and the video or image on the right follows. To add media, open `index.html`, find the product's `.media-item` (ids like `guardia-media-1`) and replace its `.media-placeholder` with an `<img>` or a `<video muted loop playsinline autoplay>`.
- `assets/`: images exported from Figma.

No build step. Open `index.html` in a browser, or run any static server, such as `npx serve .`.

## Notes

- Font: the design uses BDO Grotesk, which is not on Google Fonts. Add its font files with an @font-face rule; until then the page uses Inter Tight.
- The icons and logo in `assets/` are 1x exports. Swap in SVG or 2x exports from Figma for sharper images on high-resolution screens.
- The Product, Solutions and Resources dropdowns don't have menus yet.
