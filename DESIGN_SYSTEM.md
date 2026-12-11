# Design System Document

### Name: Estate Sovereign Design System — Editorial Edition

## 1. Overview & Creative North Star: "The Financial Curator"

This design system is engineered to distance the El-Moore Real Estate experience from the cluttered, transactional nature of standard property portals. We are not building a listing site; we are crafting a private investment dashboard.

**Creative North Star: The Financial Curator**
The aesthetic is rooted in the high-end editorial world of private banking and architectural journals. It prioritizes white space as a luxury commodity, uses intentional asymmetry to guide the eye through complex financial data, and employs a "layered paper" philosophy. The interface should feel as though information is being presented on heavy-stock vellum, curated specifically for a high-net-worth individual. We break the grid through overlapping elements—where imagery slightly bleeds over container boundaries—to create a sense of bespoke, hand-crafted digital architecture.

---

## 2. Colour: Three Brand Colours, One Job Each

Every value derives from the brand guide's three colours (Forest `#142C26`, Champagne Gold `#CDBF8A`, Paper `#FAF9F5`). Tokens live in `app/globals.css`.

| Token | Hex | Role |
|---|---|---|
| `forest-950` | `#0C1A16` | Dark page canvas |
| `forest-900` | `#142C26` | **Brand primary.** Raised surfaces on dark; solid fills on light |
| `forest-800` | `#1D3A32` | Hover / pressed on dark |
| `forest-700` | `#2F4A42` | Hairlines and inputs on dark |
| `ivory` | `#F2EFE6` | Text on dark |
| `paper` | `#FAF9F5` | Light page canvas |
| `paper-200` | `#F1EEE3` | Tonal layer on light |
| `paper-300` | `#E7E2D3` | Hairlines and inputs on light |
| `gold` | `#CDBF8A` | **Accent only:** the one primary CTA per view, prices and key metrics, the active indicator |
| `gold-ink` | `#74682E` | Gold as *text* on light (5.3:1 on paper). Never use `gold` for text on light |

**Text tiers.** Use `text-foreground`, `text-text-2` and `text-text-3`. Every tier is ≥4.5:1 on its canvas:
- on dark: ivory 100% / 72% / 56%
- on light: forest 100% / 72% / 68%

### Light and dark pages

- **Dark:** marketing pages (Home, About).
- **Paper:** reading and working pages (Blog and articles, Listings, Detail, Calculator, Saved, Profile, Helpdesk). The Blog index closes on a forest band (masterclass and newsletter) for its touch of green.

Wrap a dark page or section in `.theme-dark`. Every semantic token (`--background`, `--foreground`, `--muted`, `--border`, …) flips inside it, including shadcn/ui components, so you never write per-component dark styles. When a page becomes dark, add its route to `DARK_ROUTES` in `components/navbar.tsx`. Account pages (sign in, sign up, password reset, claim account) share `components/auth/auth-shell.tsx`: a graded photograph on the left, the form on forest on the right, with `AuthStep`, `FormError` and `SubmitButton` for each step. When only part of a page is dark (the property detail's title band, the 404, the Blog index's closing band), call `useDarkUnderNav(ref)` from `components/nav-theme.ts` on that section instead: the navbar goes dark exactly while the section is under it.

### Glass

Floating chrome is translucent, and content scrolls under it:
- `glass-forest`: the navbar on dark pages
- `glass-paper`: the navbar on light pages
- `glass-panel`: panels laid over photography

All glass becomes solid under `prefers-reduced-transparency`.

---

## 3. Typography: Fraunces + Axiforma

- **Fraunces** (variable, optical-size axis) is for display type and figures. Use light weights at large sizes, and mix italic with roman inside one headline by wrapping the emphasised words in `<em>`.
- **Axiforma** is for body text, labels, buttons and all UI.

Tracking and leading are size-specific: large type tightens, small type opens up. These classes have zero specificity (`:where()`), so a utility on the same element (`text-[clamp(...)]`, `text-gold`) always wins.

| Class | Use |
|---|---|
| `.display-xl` | Hero and footer wordmark. Leading 0.86, −0.035em, uppercase |
| `.display` | Section headlines. Leading 0.95, −0.025em, uppercase |
| `.headline` | Sub-headlines |
| `.numeral` | Stats and prices. Tabular lining figures |
| `.label` / `<SectionLabel>` | The "(ABOUT)" parenthesised section marker. Fraunces italic caps |
| `.body-editorial` | Body copy at a 38ch measure, in `text-2` |
| `.ui-caps` | Small uppercase UI text, +0.08em |

### Type scale
Every size is in `rem`, so it follows the reader's text-size setting. Use the scale tokens (Tailwind utilities `text-caption`, `text-footnote`, …) rather than arbitrary values.

| Token | Default | Use |
|---|---|---|
| `text-caption` | 12px | Caps labels, meta, badges. **The floor: nothing is set smaller.** |
| `text-footnote` | 13px | Buttons, section labels, notes |
| `text-callout` | 14px | Secondary copy |
| `text-body` | 16px | Body copy, and every input (below 16px, iOS zooms the page on focus) |
| `text-lead` | 18px | Intros |
| `text-title-3` | 20px | Card titles |
| `text-title-2` | 24px | Sub-headings |
| `text-title-1` | 32px | Smallest section heading |

**Display sizes** are written `min(clamp(calc(1rem + Npx), Xvw, Yrem), var(--cap))`:
- `calc(1rem + Npx)` is the floor. N = (default size − 16px), so a heading grows by the same number of pixels as body text when the reader enlarges text. It always stays larger than body copy, but doesn't balloon.
- `Xvw` and `Yrem` are the fluid size and the ceiling.
- `--cap` (set on `.display-xl`, `.display` and `.headline`) limits the size to a share of the viewport width, so the longest word still fits on one line. Headings also have `overflow-wrap: break-word` as a last resort.

### Large text (Dynamic Type, Android font scale, browser text size)
- **iOS:** `html { font: -apple-system-body }` (scoped to iOS) makes `1rem` follow the Dynamic Type setting, at 17px by default.
- **Android Chrome:** `<meta name="text-scale" content="scale">` makes it follow the OS font scale.
- **Desktop browsers** follow the browser's default font size.

Layouts must hold at 200% text. They are tested at 390px and 1440px wide with 20, 24 and 32px base sizes; no page may scroll sideways. Rules that make this work:
- **Grid columns:** columns of `.container.grid` have `min-width: 0`. In other grids and flex rows, give text-bearing children `min-w-0`.
- **Wrapping:** rows of chips, selectors and header + link pairs use `flex-wrap`; never `whitespace-nowrap` on running text.
- **Media-query breakpoints** are in `rem`, so at large text a phone gets the single-column layout. A two-up row on mobile uses `min-[21rem]:grid-cols-2`, not a bare `grid-cols-2`.
- **Fixed chrome** (navbar height, nav icon buttons, logo, chat button) grows with text only up to a cap, e.g. `min(2.75rem, 52px)`, the way iOS bars do, so it never crowds out content.
- **Measured, not assumed:** never hard-code the height of text-bearing chrome. The mobile booking bar measures itself into `--bottom-bar`.
- **Accessible tables:** `sr-only` must go on a wrapper `<div>`, not on a `<table>` (tables ignore `width: 1px` and widen the page).

---

## 4. Elevation & Depth

- **Prefer tone over shadow.** Separate regions with background shifts and photography, not boxes.
- **Hairlines** (`border-hairline`, `<DrawLine>`) are allowed for lists, accordions and step sequences. Don't use them to box sections.
- **Overlap creates depth.** A small photograph overlapping a large one (see the homepage Process section) replaces drop shadows.

---

## 5. Components

### Buttons: pills and chips
`.pill` plus a variant:
- `pill-ivory`: solid, on dark
- `pill-forest`: solid, on light
- `pill-gold`: the single primary conversion in a view
- `pill-ghost`: outline

`.chip` is a segmented-control option: the listings status filter, the calculator hold period and the drawer tabs. The active fill is a shared `layoutId` element behind a `<span className="relative">` label.

Standards (both classes):
- **44px minimum tap target** (`min-height: 2.75rem`). Text-only buttons (Edit, Sign out, Resend) get `inline-flex min-h-11 items-center` and keep their compact look.
- **Optically centred labels.** `text-box: trim-both cap alphabetic` trims the line box to the capital letters, so a caps label is centred on both axes whatever the line-height; `text-align: center` completes it. **Wrap a `<button>`'s label in a `<span>`:** Chrome lays out button content in an internal box, so bare button text sits about 1.5px high. Links don't need the wrapper.
- **Wrap, don't overflow:** labels are `text-wrap: balance` with `max-width: 100%`; a long label at a large text size becomes two centred lines.
- **Press feedback** comes on pointer-down (`:active` scale 0.97).

### Photography
- **Always use `<Photo>`** (`components/ui/photo.tsx`, a wrapper around `next/image`), never a bare `<img>`. Every photo is then served as AVIF or WebP at the width the layout needs.
  - Give it an honest `sizes` value (e.g. `"(min-width: 1024px) 50vw, 100vw"`). Without one, phones download desktop-sized files.
  - Set `priority` only on the first visible photo.
  - Use quality 70 by default and 82 for full-bleed heroes. These are the only values `next.config.ts` allows.
- **Brand photos live in `lib/photos.ts`** as static imports, with alt text that describes what is actually in the frame. Static imports also give a blurred placeholder while the photo loads. To swap a photo, change the import there.
- **Source resolution:** at least 2400px on the long edge for anything shown full-bleed or larger than half the screen. Photos are displayed at 2× on retina screens, so an 800px source looks soft at any size above about 400px.
- **Text over photos** needs a scrim tuned for the *brightest* photo it could sit on. Anchor it where the text is: a soft radial or linear shade, not a box. See the homepage hero.

### Editorial patterns (homepage)
- **Hero card:** full-bleed photograph inset by 12px with a 20px radius, and the giant wordmark anchored bottom-left.
- **Staggered columns:** headline low-left, portrait centre, copy high-right.
- **Scattered numerals:** stats placed freely across an open grid, with no boxes or icons.
- **Showroom carousel:** a staggered row of photographs with `(1)(2)(3)` selectors. The listing title sits on the canvas above the photos, never on them: uploaded photos are unpredictable (often bright renders) and titles run long. Headline size, sentence case, up to 3 lines on phones and 2 on wider screens, in a reserved height so the stage never jumps.
- **Arch-top panels:** `.arch-top` (a scalloped mask) on `glass-panel`, laid over a dimmed photograph.

---

## 6. Motion

Primitives live in `components/motion/`. Easing is `--ease-editorial` = `cubic-bezier(0.22, 1, 0.36, 1)`.

| Primitive | Behaviour |
|---|---|
| `RevealText` | Masked line-by-line rise: 0.95s, 0.09s stagger |
| `RevealImage` | Clip-path wipe plus the photo settling from a 1.15× zoom, 1.2s |
| `FadeUp` | Supporting copy arriving after a headline: 18px rise, 0.8s |
| `DrawLine` | Hairline drawing left to right |
| `Parallax` | Scroll-linked drift of ±20–90px, run by CSS scroll-driven animations (`scroll-effects.tsx`) |
| `PageTopDrift` | Drift over the first screen of scroll, for the hero |
| `AnimatedCounter` | Ease-out count-up that re-targets when live data lands |
| `SmoothScroll` | Lenis inertial scroll, mouse and trackpad only. Native inside dialogs and drawers, and on touch devices |

**Rules**
- Order of entrance: headline first, then images, then body copy and buttons.
- Scroll reveals fire once.
- Anything a user can touch uses a critically damped spring (no bounce). Bounce is allowed only after a flick.
- Draggable things track the pointer 1:1. They project momentum (paging rate 0.99) and hand the release velocity to the settle spring.
- **Keep motion off the main thread (mobile smoothness).** Phones scroll on the compositor thread, so anything JavaScript moves while the page scrolls lags a frame and jitters.
  - Animate `opacity`, `clipPath` and **whole `transform` strings** (`transform: "translateY(18px)"`), never framer's `y`, `x`, `scale` or `scaleX` shorthands. Only the former are handed to the compositor.
  - Never drive a transform from the scroll position in JavaScript (`useScroll` + `useTransform`). Use `Parallax` or `PageTopDrift`: they use CSS scroll timelines, falling back to framer-motion only for a mouse on browsers without support.
  - Things that loop (the hero autoplay) pause when off screen. Slides that have faded out are `visibility: hidden`.
  - Glass chrome uses a smaller blur radius on touch devices.
- **Reduced motion:** springs, slides and parallax become short fades; autoplay stops; Lenis is off. Use `useReducedMotion` from `components/motion/use-reduced-motion` (hydration-safe), not framer-motion's.

---

## 7. Do's and Don'ts

**Do:**
- Leave space empty; most of a screen should be canvas.
- Put asymmetric layouts on a 12-column grid.
- Let photography carry the colour.

**Don't:**
- Use gold for more than the one primary CTA, prices and key metrics, and active state.
- Use pure black or pure white for text. Use `ivory` and `forest-900`.
- Use "standard" heavy icons. Use thin-stroke `lucide-react` icons at 1.5–1.75 stroke.
- Use `.eyebrow` or `ScrollReveal` in new work. They're kept only for pages not yet migrated.
