# Kodiaway — design system notes

A short record of what was extracted from the one-pass structural review of
`arva.com`, and how it was translated into an original system for Kodiaway.
Only layout logic, rhythm and interaction patterns were carried over. No copy,
imagery, logos or brand assets were reused.

---

## 1. What the reference actually does

| Layer | Observation |
| --- | --- |
| Hero | Full-viewport poster inside an 8px inset, rounded 24px frame; centred serif headline with one emphasised line; two pill CTAs; "scroll to explore" at the bottom. The hero is **sticky**: the next section slides up and covers it with a rounded top edge. |
| Navigation | Fixed, transparent over the poster (white text), then switches to a solid light bar once content covers the hero. Centred links with hover dropdowns, region switcher, white pill CTA. |
| Body | A card mosaic: dark green text card beside a photo, then a cream text card beside a photo, 8px gutters, 20px radii. |
| Proof | Full-width metric band: pill label, four columns separated by hairlines, serif metric labels, oversized light numerals. |
| Reach | Map/coverage block with a statement on one side and a data visual on the other. |
| Social proof | Dark full-bleed testimonial rail, glass cards, horizontal drag. |
| Close | Sky-blue CTA band with a rounded top, then a deep-green footer with newsletter, map, address, legal row. |
| Type | Editorial serif for headings, neutral grotesk for UI and body, monospace for micro-labels. |
| Palette | Deep teal-green, warm cream, chartreuse signal, dusty sky blue. |

## 2. Kodiaway tokens

### Colour

| Token | Value | Role |
| --- | --- | --- |
| `--navy` | `#00377a` | Primary brand surface, dark cards, footer (logo navy) |
| `--navy-deep` | `#002a5c` | Footer, ticker, inset depth |
| `--navy-soft` | `#0a4a8c` | Hover / secondary dark |
| `--bronze` | `#9b7e44` | Logo metal: mark fills, decorative rules |
| `--cream` | `#f3efe3` | Warm card surface, accents on dark |
| `--cream-warm` | `#f9f6ee` | Page sheet |
| `--cream-paper` | `#fdfbf5` | Popovers, tags |
| `--gold` | `#d9b45c` | Signal: CTAs, active states, data highlights |
| `--sand` | `#cbbe9e` | Secondary text on dark, dividers, globe land |
| `--sky` | `#a9c3de` | Closing CTA band, one hero button |
| `--ink` | `#2e2c27` | Body text on light |
| `--line` | `rgba(0,55,122,.14)` | Hairline rules |

Contrast: navy-on-cream and cream-on-navy both exceed AA for body copy; gold
is used only for large text, chips and icons, never for small body copy.

### Type

| Role | Family | Size / treatment |
| --- | --- | --- |
| Display / H1 | Fraunces (variable, soft serif) | `clamp(2.35rem, 4vw, 4.65rem)`, weight 300, line-height 1.02, `-0.03em` |
| Section H2 | Fraunces | `clamp(1.8rem, 4vw, 3.25rem)`, weight 300, one emphasised italic line |
| Card title | Fraunces | `1.25–1.9rem` |
| UI / body | Inter | `0.875–1.0625rem`, line-height 1.55–1.65 |
| Micro-label | JetBrains Mono | `0.56–0.69rem`, `0.12em` tracking, uppercase |
| Metrics | Inter, weight 300 | `clamp(3rem, 8vw, 4.5rem)`, tabular numerals |

### Space & shape

- 4px base unit. Steps: 4 / 8 / 12 / 16 / 24 / 32 / 40 / 56 / 72 / 96.
- Page gutter `clamp(16px, 3.2vw, 32px)`; container 1280px.
- Section rhythm `clamp(64px, 8vw, 120px)`.
- Radii: 20px cards, 24px panels/sheet, 999px pills.
- Hairlines at 14% forest for structure, no heavy borders.

### Motion

- Easing: `cubic-bezier(.16,1,.3,1)` for entrances, `cubic-bezier(.22,.61,.36,1)` for hovers.
- Entrances: 900ms fade + 26px rise, staggered 70–90ms via `--reveal-delay`, driven by one IntersectionObserver.
- Hero: 2.4s image settle, sequential copy rise.
- Micro-interactions: arrow chips rotate/slide, image scale 1.035–1.045, dropdown 320ms.
- Every animation has a `prefers-reduced-motion` path that resolves to the final frame.

## 3. Component inventory

`Ticker` · `Navbar` (+ dropdown, mobile sheet) · `Hero` · `Benefits` · `ImpactStats`
(+ `CountUp`) · `Network` (dot-field map) · `Services` · `Testimonials` (drag rail)
· `News` · `CtaBanner` · `Footer` (+ `NewsletterForm`) · shared `Icons`, `Logo`,
`ScrollReveal`.

## 4. Responsive rules

- Mobile-first; breakpoints at 520 / 600 / 700 / 760 / 900 / 960 / 1000 / 1180 / 1100px depending on component needs.
- Hero: bottom-aligned left copy on mobile, centred on ≥768px.
- Benefit mosaic: one column on mobile, alternating photo/text at ≥760px.
- Stats: stacked with dividers → 2 columns → 4 columns.
- Region table collapses two metadata columns on small screens.
- Testimonial rail: 82% card width with snap on mobile, fixed 400px cards on desktop with arrow controls.
- Navigation becomes a full-screen forest sheet below 1180px.
