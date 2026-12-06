# AGENTS.md — Kodiaway

Marketing site for a fictional regenerative supply-chain company. Next.js 15 App Router,
React 19, TypeScript, CSS Modules. Fully static (`output: "export"`): **no backend, no API
routes, no server actions, no database, no client-side data layer.**

## Commands

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # tsc --noEmit — run this after any code change
npm run build      # static export to ./out
npm start          # serve ./out via scripts/serve.mjs
```

There is no test suite and no linter. `npm run typecheck` + `npm run build` are the checks.

## Hard rules

- **Copy never goes in a component.** All human-readable text lives in `locales/{en,ar,de,fr,zh}.json`
  and is read with `useTranslations(ns)` / `getTranslations(ns)`. Add the key to **all five**
  catalogs, same namespace and key path, or the build/UI breaks for that locale.
- `data/site.ts` holds only what must not translate: anchors, icon names, media paths, ordering,
  figures. Never put sentences there.
- **Styling is CSS custom properties in `app/globals.css` + one `Component.module.css` per
  component.** No Tailwind, no UI kit, no inline style objects for static styling, no new CSS
  framework or dependency for a few lines. Use existing tokens (`--navy`, `--bronze`, `--gold`,
  `--sand`, `--cream`, `--sky`, `--ink`, `--line`) and the 4px space scale — see `DESIGN.md`.
- RTL: Arabic is a real locale. Never hardcode `left`/`right` for layout; use logical
  properties (`margin-inline-start`, `inset-inline-end`, …) and check `[dir="rtl"]` in the
  module when needed. `<html lang>`/`dir` come from `app/[locale]/layout.tsx`.
- Links that leave the current locale must use `@/i18n/navigation` (`Link`, `usePathname`,
  `useRouter`). Plain in-page anchors (`#id`) stay plain.
- Fonts are vendored in `app/fonts/` and loaded with `next/font/local`. Never call Google Fonts
  or any CDN — the build must stay offline.
- Artwork is generated: `node scripts/generate-art.mjs` writes `public/media/*.svg`. Do not
  hand-add third-party images.

## Structure

```
app/layout.tsx              root redirect → /en
app/[locale]/layout.tsx     fonts, metadata, <html lang dir>, NextIntlClientProvider, MotionProvider
app/[locale]/page.tsx       section composition
app/globals.css             tokens, reset, shared primitives (.sheet, .container, .sr-only…)
components/*.tsx            one section per file + matching *.module.css
components/motion/          gsap.ts (single plugin registration), lenis.ts, MotionProvider.tsx
components/globe/           three.js globe + CityCard
data/site.ts, data/globe.ts structural data only
public/data/world-land.json country polygons for the globe (generated)
i18n/                       routing.ts (locale list), request.ts, navigation.ts
locales/*.json              all copy
scripts/                    generate-art.mjs, build-geo.mjs, serve.mjs
```

## Globe

`components/globe/` is the only WebGL island. Its architecture:

- `scripts/build-geo.mjs` reads the cached Natural Earth 1:110m GeoJSON and writes
  `public/data/world-land.json` as `{ countries: [{ iso, polygons: [[outer, …holes]] }] }` —
  open rings (no repeated closing point), split at the antimeridian, Polygon/MultiPolygon
  nesting preserved so holes survive. Regenerate with `node scripts/build-geo.mjs`.
- **Land is filled mesh geometry, never outlines.** `useGlobeScene.ts` triangulates each
  country in a local lon/lat plane with three's bundled earcut
  (`THREE.ShapeUtils.triangulateShape`), subdivides any triangle wider than `FACET_STEP`
  degrees so the flat facets stay on the sphere, then projects vertices back out with
  `latLonToVector3`. Keep `FACET_STEP` under ~8°: beyond that a facet chord dips through the
  ocean sphere.
- Three visual tiers, all from the palette: ocean = `--navy-deep`-dark unlit body, land =
  `--sand` (all countries merged into **one** mesh, one draw call), highlighted country =
  `--navy`. Cities are dots only (`--gold`); nothing glows at a point.
- City → country: `data/globe.ts` carries the ISO A3 code per site, resolved against
  `world-land.json` into `countryByIso`. Activating a site builds (and caches) that country's
  own mesh at `HIGHLIGHT_RADIUS` and GSAP-tweens `highlightMat` opacity + `highlightMat.color`
  sand → navy; leaving tweens it back to sand and hides it, so switching countries never snaps.
- Radii are ordered on purpose (body < land < highlight < graticule < city dots) to avoid
  z-fighting; the graticule is faint and secondary to the land.
- The globe deliberately breaks out of its panel: `.canvas` is absolutely positioned and
  outgrows `.canvasWrap` by `--globe-spill` (a custom property on `.stage`), so `.stage` keeps
  `overflow: visible` and `useGlobeScene` sizes the renderer from `canvas.getBoundingClientRect()`
  — never from the wrap. Give the wrap a size in layout terms and the canvas a bigger one; a
  `transform: scale()` or a clipped ancestor would blur or re-clip the sphere. The canvas has no
  pointer events; hover/focus stays on the site cards.
- The scene disposes every geometry/material it created plus the cached country meshes on
  unmount — this is what keeps locale switching (a route remount) stable.

## Client-side conventions

- Add `"use client"` only to files that need state, effects or browser APIs. Sections are server
  components by default; they render `useTranslations` fine.
- Motion: import GSAP **only** from `@/components/motion/gsap` (plugins already registered);
  smooth scroll comes from `setLenis`/Lenis in `MotionProvider`. Use `useGSAP` scoped to a ref
  and always clean up. Every animation must respect `prefers-reduced-motion: reduce` — return
  early and leave the static document, as `Hero.tsx` and `MotionProvider.tsx` do.
- Entrance animations hang off `[data-reveal]` + optional `--reveal-delay`; do not spawn extra
  IntersectionObservers.
- Keep images/graphics CSS- or SVG-based where possible; `next/image` optimization is disabled.

## Accessibility (non-negotiable)

Landmark structure, labelled interactive controls, `aria-expanded` on disclosures, `inert` on the
closed mobile sheet, visible focus rings, keyboard access to dropdowns/rail/form, WCAG AA body
contrast on its surface. Gold (`--gold`) is for large text, chips and icons only — never small
body copy.

## Notes

- `README.md` is slightly stale: copy now lives in `locales/*.json` (not `data/site.ts`), and
  `ScrollReveal.tsx` was replaced by `components/motion/MotionProvider.tsx`. Trust the code.
- Content is illustrative. Nothing here is a real company, address or metric.
