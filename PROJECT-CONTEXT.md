# LangProtect website: project context

Saved on 22 Dec 2026 as version **live-2026-12-22**. This is the site exactly as it was live at that time (main at commit db5e097), on GitHub Pages: https://rishavkatoch899-create.github.io/LangWebsite/

## What the site is

A one-page marketing site for LangProtect, built from the Figma file "Home Page" (frame 742:24353). Plain HTML, CSS and JavaScript, with no build step.

- `index.html`: page markup
- `styles.css`: hero and global styles (colors and fonts as CSS variables)
- `sections.css`: sections below the hero, including the platform shield section
- `script.js`: mobile menu, falling AI icons and the jellyfish
- `platform3d.js`: 3D shield wheel (three.js, loaded from `assets/wheel/`)
- `timeline.js`: the 8-second timeline under each product's feature titles
- `assets/`: images exported from Figma, jellyfish art (`assets/jelly-gl/`)

## What was done, in order

### 20 Dec 2026
1. **Hero built from Figma:** nav, heading, buttons, floating AI icons and stats row. Hosted in this repo and published with GitHub Pages.
2. **Falling AI icons:** a slow, endless downward drift in the hero, like alloy.app.
3. **Glowing tentacles:** soft light pulses travel down the jellyfish tentacles in a heartbeat rhythm, and the head glows when the light arrives.
4. **Sections below the hero:** attack surface (3 risk cards), Meet LangProtect, and the platform section with 3 shields (Visibility, Governance, Protection). Typos fixed ("Governance", "AI"), and dark labels made light and moved inside the shields.
5. **One jellyfish for the whole page:** the tentacles had broken between sections, so the jellyfish became one page-wide layer.
6. **Next.js redesign tried and rejected:** a full rebuild in code was published, then rolled back the same day. It is kept on branch `v2-nextjs`. The original static site is on branch `v1-static`.
7. **New WebGL jellyfish:** made from the "image 703.png" artwork. Tentacles sway, the bell breathes, there is a steady soft violet glow and one pulse every 8 seconds. Broken tentacle ends were joined, the star was removed, and the tentacles in the hero no longer cross. Streaks and staggered tentacles were tried and rejected.
8. **Readability pass (hero, attack surface, Meet LangProtect):** WCAG AA contrast, a soft dark shade behind text over the jellyfish, larger body text and line spacing, visible focus ring, skip link. Layout and copy unchanged.

### 21 Dec 2026
9. **3D shield wheel in the platform section:** as you scroll, the 3 shields turn together like a wheel, line up one behind another, and the view flies through them to Guardia, Armor and Vector (inspired by the laboiteaslides.fr headset scroll). Product text comes from the jellyfish concept file. Without WebGL, or with reduced motion on, a flat layout shows instead.
10. **Rounds of changes on the shield section:**
    - Equal gaps between the 3 shields.
    - Tilt after lining up: removed in one round, then kept, since Rishav said the tilt is OK.
    - Previews tried and not used: "one shield at a time", "more distance", "nested rings" and "portal" (saved in the project files under `shield-wheel/versions/`).
    - **Final choice, now live:** each product comes out from behind its shield, seen through the shield's opening until the view reaches it.
11. **Product timeline:** no numbered steps and no Pause button. A thin line under each feature title (Shadow AI discovery, Sensitive data protection, Govern and control, AI spend optimization) fills over 8 seconds, then the next feature starts. Clicking a title jumps to it. It holds still on hover or keyboard focus, for accessibility. The video and image boxes on the right are labeled placeholders, to be swapped for real media.

## Not live yet (built, waiting for a decision)

- **Concept file sections:** 13 sections copied word for word from "LangProtect jellyfish concept, Version 4" (Security that enables AI, numbers, 19 risk categories, AI Red Team, Without vs With, How, Deploy, logos, testimonials, trust, blog, FAQ, closing call to action) plus its footer. Content only, no animations yet. Open question: put all 13 live, trim to match the newer "homepage v15, dark" design, or wait.
- **Meet LangProtect scroll animation:** words of the paragraph light up one by one as you scroll (like v15). Plan agreed, not built.

## Backup branches in this repo

| Branch | What it holds |
| --- | --- |
| `live-2026-12-22` | This saved version, with this file |
| `before-behind-shield` | Shield wheel before the behind-the-shield change |
| `before-concept-sections` | Base for the concept sections work |
| `before-shield-wheel` | Site before the 3D shield wheel |
| `before-hero-untangle` | Before the hero tentacles were untangled |
| `before-readability-pass` | Before the readability pass |
| `before-new-jellyfish` | Before the WebGL jellyfish |
| `v1-static` | First static site |
| `v2-nextjs` | Rejected Next.js redesign |

## Open notes

- The design font BDO Grotesk isn't on Google Fonts, so the page uses Inter Tight until its font files are added.
- The Product, Solutions and Resources menus have no dropdown content yet.
- Some copy is left as written in Figma for review ("bypass" and "control" grammar, "Whenever" vs "Wherever").
- The 3D was checked in software rendering only; smoothness on a real GPU is checked on Rishav's Mac.
