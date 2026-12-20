# LangProtect website

The LangProtect home page, built with Next.js, Tailwind CSS and GSAP, and served by GitHub Pages
from the root of the `main` branch.

- `web/`: the source. Sections live in `web/components/`, the jellyfish in `web/lib/jellyfish.ts`
  (drawn and animated in code on a canvas, no images).
- Everything else at the root (`index.html`, `_next/`, …) is the built site. Don't edit it by hand.

## Work on it

```
cd web
npm install
npm run dev        # http://localhost:3000/LangWebsite
npm run deploy     # builds and copies the static site to the repository root
```

Then commit and push `main`. GitHub Pages picks it up in a minute or two.

The previous plain HTML version is kept in git as the tag `v1-static`.

## Notes

- Font: the design uses BDO Grotesk, which isn't freely available. The site uses Inter Tight,
  self-hosted from Fontsource. Add BDO Grotesk files with an @font-face rule in
  `web/app/globals.css` to switch.
- AI tool logos come from Simple Icons (CC0). The marks belong to their owners.
