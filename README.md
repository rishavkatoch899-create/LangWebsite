# LangProtect website

The LangProtect marketing site, built section by section from the Figma file "Home Page".

## What's here

- `index.html`: the page markup. So far it has the hero section (nav, heading, buttons, floating AI icons and the stats row).
- `styles.css`: all styles. Colors and fonts are set as CSS variables at the top.
- `script.js`: the mobile menu toggle.
- `assets/`: images exported from Figma.

No build step. Open `index.html` in a browser, or run any static server, such as `npx serve .`.

## Notes

- Font: the design uses BDO Grotesk, which is not on Google Fonts. Add its font files with an @font-face rule; until then the page uses Inter Tight.
- The icons and logo in `assets/` are 1x exports. Swap in SVG or 2x exports from Figma for sharper images on high-resolution screens.
- The Product, Solutions and Resources dropdowns don't have menus yet.
