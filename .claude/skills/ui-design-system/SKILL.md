---
name: ui-design-system
description: Cubing Kerala (Astro rewrite) UI/design-system reference — layout primitives, the shared table system, dark mode wiring, button/link conventions, and established component patterns. Load before building or changing any visual section, page, or component in astro-app/, so new work stays consistent with what already exists.
---

# Cubing Kerala — UI design system

Reference this before adding or changing anything visual. The rule of thumb: **reuse
an established primitive instead of inventing a new one-off pattern.** If something
here doesn't cover the case, look for the closest existing pattern and match it rather
than freelancing a new style.

## Stack

Astro 7 (`@astrojs/cloudflare`, Workers mode) + `@astrojs/react` islands + Tailwind CSS
v4 (CSS-first config). Plain `.astro` for static markup; React (`.tsx` + `client:load`)
only for components with real interactivity (state, effects, event handlers). Verify a
component actually needs hydration before adding `client:load` — check the built HTML
for `astro-island`/`component-export` if unsure.

## Layout primitives

- **Headings use the shared styles in `src/lib/typography.ts`:** `PAGE_TITLE`
  (every `<h1>`, including the landing hero), `SECTION_TITLE` (major page
  sections), `SUBSECTION_TITLE` (panels/blocks inside a section). Never
  hand-write heading sizes.
- **Action buttons are links:** Refresh, Join Cubing Kerala, "Register for this
  competition" and "More details on the WCA" are `Button variant="link"
  className="h-auto px-0"`; dropdown triggers (rankings event/round, admin role)
  use `LINK_TRIGGER` from `src/lib/typography.ts` — same green text, weight and
  hover underline. The hero stats pill is a rounded-full bordered pill.
- **Buttons have no shadow:** every Button variant, dropdown trigger and the
  hero stats pill are flat (border only). Don't add `shadow*` to button-like controls.
- **Hovers are neutral:** `--accent` is a neutral grey — hovering a button,
  dropdown trigger or menu item gives a grey lift, and bordered controls also
  brighten their border slightly (`hover:border-foreground/15`). The brand accent `--primary` is
  a light fluorescent green (~#5cff52 in dark mode; a deeper vivid green
  in light mode). Muted links and icons turn `text-primary` (green) on hover.
- **Descriptions use `DESCRIPTION_TEXT`** (`src/lib/typography.ts`,
  `text-base text-muted-foreground`) — every muted paragraph under a heading
  (hero, section intros, page subtitles) shares it, so they're all one size.
  Don't hand-write `text-sm md:text-base` / `sm:text-lg` variants.
- **Sticker icons:** `StickerIcon` (`src/components/ui/sticker-icon.tsx`) —
  the pastel "cube community" set (cube, trophy, stopwatch, podium, people,
  pin, calendar, medal, shuffle), each with its own color and tilt. Used next to
  landing section labels (`LandingSection`'s `icon` prop), the hero (cube) and
  small `size-6` stickers before matching sub-headings. Reuse these instead
  of adding new icon styles; static, no hover animation.
- **Navbar:** logo left; links, theme toggle and Login grouped on the right.

- **Desktop scale-up / use rem, not px:** `html`'s font-size in `global.css` grows
  fluidly from 100% (≤1024px windows) to 115% (≥1440px), and everything sized in
  rem follows. Write layout sizes (widths, column widths, heights, arbitrary text
  sizes) in rem — e.g. `w-[9.375rem]`, not `w-[150px]` — or they won't scale with
  the rest of the page. Breakpoints (`min-[1400px]:` etc.) stay in px.
- **`NAVBAR_CONTAINER_CLASS`** (`src/components/layout/navbar/layout.ts`) is the one
  true max-width container (steps up to 87.5rem — 1400px at base size). It's the width ceiling for the
  navbar, footer, and every full-width page section — content never exceeds it. A
  narrower column (e.g. `max-w-160` / `max-w-3xl`) is used *inside* it for hero text or
  other deliberately narrow reading columns, never as a replacement for it.
- **`cn()`** (`@/lib/utils`, clsx + tailwind-merge) for every conditional/merged
  className. Don't hand-concatenate template strings for conditional classes.
- **A hero/first-screen section fills the viewport below the sticky navbar, capped
  on tall monitors:** `HeroSection` uses
  `min-h-[min(calc(100dvh-4rem),54rem)] flex flex-col justify-between` — `4rem`
  matches the navbar's `h-16` row, and the `min()` cap keeps it from becoming an
  empty gap on very tall desktop screens. `justify-between` anchors the top content
  (headline, etc.) to the top and the next element (the photo collage) to the
  bottom. Without a min-height here, a short first screen lets the next landing
  section peek in at the bottom of the viewport on load, which reads as unfinished
  rather than a deliberate "scroll for more" cue.
- Page sections wrap in `<div class={NAVBAR_CONTAINER_CLASS}>` with `py-6 sm:py-10` (or
  similar) for list/detail pages; the homepage uses `flex flex-col gap-28` between
  stacked sections inside that same container.

## Dark mode

- Class-based, not media-query: toggled by adding/removing `.dark` on `<html>`, driven
  by `useTheme()` + `localStorage` (`ck_theme` key). **Requires**
  `@custom-variant dark (&:where(.dark, .dark *));` in `src/styles/global.css` — without
  it, Tailwind v4 silently falls back to a media-query `dark:`, and every `dark:`
  utility in the app stops responding to the manual toggle. Never remove this.
- `src/layouts/Layout.astro` has an inline anti-FOUC `<script is:inline>` that applies
  `.dark` before first paint by reading the same localStorage key — keep it in sync if
  the storage key or logic ever changes.
- **Image inversion for dark mode**: only safe on a genuinely monochrome asset.
  Before adding `dark:invert` to a logo/icon image, check its actual pixel data (e.g.
  `PIL`/`getcolors()`) to confirm every non-transparent pixel is true grayscale
  (R=G=B). Inverting a multi-color PNG distorts it (confirmed bug this project hit —
  looked fine in light mode, became an unrecognizable mess in dark mode once inverted).
  The footer's Allen John logo (`public/allen-logo-transparent.png`) is a verified-safe
  example of this pattern.
- Theme switches are instant everywhere: `useTheme` adds `theme-switching` to
  `<html>` for the frame the `dark` class flips, which suspends all transitions
  (`global.css`). `transition-colors` on controls is fine — don't add per-component
  workarounds for theme-toggle fades. Toggle the theme only via `useTheme`.
- The viewport meta tag (`width=device-width, initial-scale=1`) in `Layout.astro` is
  load-bearing — its absence caused a real mobile rendering bug (whole page shrinking
  into a framed box). Don't touch it without a specific reason.

## The shared table system ("DATA_GRID")

`src/components/ui/data-grid.ts` exports the bordered, 1px-grid table look used by
every list page (Competitions, Rankings, Members) and their homepage preview sections:

- `DATA_GRID_WRAP` — outer rounded/bordered wrapper (`rounded-md border-l border-t`)
- `DATA_GRID_TABLE`, `DATA_GRID_ROW`, `DATA_GRID_CELL`, `DATA_GRID_HEAD`,
  `DATA_GRID_TOOLBAR` — the individual piece classes

`src/components/ui/table.tsx` provides the underlying `Table`/`TableHeader`/`TableRow`/
`TableHead`/`TableBody`/`TableCell` primitives these classes are applied to.

**Homepage preview sections reuse the real table component from the full page** (e.g.
`RankingsTable`, `MembersTable`) sliced to a handful of rows — never hand-roll a
simplified duplicate table with different columns. Pattern (see
`rankings-preview-section.tsx`, `members-preview-section.tsx`,
`competitions-preview-section.tsx`'s `PastCompetitionsSection`):

```tsx
<div className="relative">
  <RealTableComponent {...slicedProps} />
  <div
    aria-hidden
    className="pointer-events-none absolute inset-x-0 bottom-0 h-16 rounded-b-md bg-gradient-to-b from-transparent to-background"
  />
</div>
<p className="mt-3 text-sm">
  <a href="/full-page" className="text-primary hover:underline">View full X →</a>
</p>
```

## Side-by-side content sections

Established by `HighlightVideoSection`, mirrored by `AchievementBanner`. Use this
whenever a section pairs one media element (image/video) with a block of text content:

```tsx
<section className="flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-center lg:gap-16">
  <MediaElement className="shrink-0 ..." />
  <div className="flex max-w-md w-full flex-col gap-4 self-start text-left lg:self-auto">
    {/* heading + description, optionally a <dl> of label/value rows */}
  </div>
</section>
```

On mobile this stacks (media first, centered); at `lg:` it goes side-by-side.

## Buttons and links

- `src/components/ui/button.tsx` — cva variants `default`/`destructive`/`outline`/
  `secondary`/`ghost`/`link`, sizes `default`/`sm`/`lg`/`icon`.
- Inline link-styled CTAs (e.g. a WCA ID with an external-link arrow) use
  `<Button variant="link" className="h-auto w-fit px-0" asChild><a>...</a></Button>`
  with an `ArrowUpRight` (lucide) icon — see `MemberDetail`'s WCA ID link and
  `AchievementBanner`'s ID link, which were deliberately made to match each other.
- Every external link: `target="_blank" rel="noopener noreferrer"`.
- Every icon-only button: `aria-label` (accessibility) **and** `cursor-pointer`
  (confirmed past bug — several navbar icon buttons were missing `cursor-pointer` and
  looked non-interactive on desktop even though they worked).

## Images and media

- Plain `<img>` everywhere — no `next/image`, no `astro:assets` `<Image>` (deliberate
  simplification; don't introduce either). Every `<img>` needs real, descriptive `alt`
  text.
- Real uploaded photos/video live under `public/images/*` and `public/videos/*`. There
  is no placeholder/stand-in component anymore — it was deleted once real assets
  replaced every spot that used it. Reference real assets directly.
- Video sections autoplay when scrolled into view and pause when scrolled out
  (`IntersectionObserver`, see `HighlightVideoSection`), `muted` + `playsInline` +
  native `controls` (autoplay must be muted or browsers block it).
- **Centered hero, headline wraps until there's room not to, a reshuffled
  bento photo grid under it:** the landing hero (`HeroSection` + the hero's
  own `<h1>`/description) is centered — `flex flex-col items-center
  text-center`.
  The headline keeps `PAGE_TITLE`'s own `text-4xl`/`md:text-5xl` (don't shrink
  it to force one line on narrow screens — a title reading the same size as
  the paragraph under it undercuts the heading hierarchy; tried a fluid
  `clamp()` down to ~1rem specifically to force one line on phones, it just
  made the title look as small as the body text, not "nicely compact").
  Instead: `max-w-3xl` so it wraps onto two sensible lines on phones/tablets
  (normal, expected there), and `xl:max-w-none xl:whitespace-nowrap` forces
  one line only once `PAGE_TITLE`'s own size actually has enough room for
  this exact phrase without any shrinking — around the hero's `xl:` (1280px
  container) step.

  The photo section underneath it (`HeroSection`'s own `photos` prop) is a
  **static bento mosaic**, not a uniform grid and not auto-cycling: `grid-cols-2
  sm:grid-cols-4 lg:grid-cols-6` (even column counts at every breakpoint, so
  a 2-wide cell always divides cleanly into a row) plus `grid-flow-row-dense`,
  with most tiles a plain `aspect-square` 1×1 cell and a couple
  (`LARGE_TILE_INDICES` — picked by position, spread out rather than
  clustered) a bigger `col-span-2 row-span-2` cell. `grid-flow-row-dense` is
  what makes this safe to hand-place without manually computing coordinates
  — the dense-packing algorithm back-fills small tiles around the big ones,
  so there's no hole left behind a 2×2 cell; an organic, not-quite-full last
  row is normal and expected for this style (the tile count doesn't need to
  divide evenly into the column count). Full width, same `~87.5rem` cap as
  the rest of the page, same framed-photo look (`border border-border
  bg-muted rounded-xl`) used everywhere else. The revealed "rest" grid (see
  below) is the exact same `PhotoGrid` component/classes — same width,
  columns and bento treatment — not a separate, smaller uniform grid; the
  two were built as one shared component specifically so they can't drift
  apart in style.

  Two mechanisms do the job six *animated* treatments at this spot were all
  trying (and failing) to do — reused feedback was specifically "I don't
  need the image itself to change, just let me get to the rest of them":
  - **A tiny inline `<script>` (`HERO_PHOTO_SHUFFLE_SCRIPT`) reshuffles
    which photos are in the featured mosaic, client-side, on every real
    page load.** This is *not* a server-side `Math.random()` — the
    homepage is one of `worker.ts`'s `CACHEABLE_PATTERNS` (edge-cached up
    to 60s fresh / 24h stale for anonymous visitors), so a server-computed
    shuffle would get frozen into that cached response and show the same
    "random" set to every visitor for most of a day instead of "every time
    the page loads". The script reads every rendered `.hero-photo-img`'s
    current `src`/`srcset`/`alt`, Fisher-Yates shuffles that list, then
    writes it back onto the *same* elements — the bento layout's CSS
    (which positions are the big `2×2` cells) is keyed to DOM position,
    not content, so this only ever changes which photo is where, never the
    mosaic's shape. **Plain vanilla JS via `dangerouslySetInnerHTML`, not a
    React island** — same reason `EventStickerCycle` embeds raw SVG the
    same way, and the same pattern as `Layout.astro`'s own anti-FOUC theme
    script: this is static, non-hydrated markup, so a plain inline script
    is the only way to run anything here at all. **If you need a
    server-computed value to vary per visitor, check whether the route is
    edge-cached first** (`worker.ts`'s `CACHEABLE_PATTERNS`) — a cached
    route needs a client-side mechanism for anything that's supposed to
    differ per *view*, not just per *render*.
  - **Whatever doesn't fit is one click away**, via two plain `<button>`s
    (`#hero-photos-more` / `#hero-photos-less`) wired up by a second tiny
    inline script (`HERO_PHOTO_TOGGLE_SCRIPT`) that toggles a `hidden`
    class on the revealed grid. `<details>`/`<summary>` was the first
    attempt, then a hidden-checkbox-+-`<label>` hack — both abandoned.
    `<details>` only allows *one* trigger, always positioned before its
    content, and this needed two: "view more" at the top (same position
    and `TEXT_LINK` style the homepage's other "View all X →" preview
    links use — `self-start text-left` override the hero's own centered
    layout) and "show fewer" at the *bottom* of the revealed grid, so
    collapsing it doesn't need a scroll back up. The checkbox+`<label>`
    version fixed *that*, but introduced a worse bug: focusing the hidden
    checkbox (`position: absolute`, clipped to 1×1px) made the browser
    scroll the whole page to the very top — confirmed empirically
    (Chromium's focus-scroll-into-view logic resolves incorrectly for an
    off-screen/clipped absolutely-positioned target; a genuinely visible
    element never triggers it, since it's already in view when clicked).
    Real `<button>`s sidestep the whole bug class. No popup-motion
    exception needed either way since the grid appears/disappears
    instantly (same rule as Dialog/Sheet/DropdownMenu/Tooltip).

  Neither of those needs a React island or `client:load` — both are plain
  `<script>` tags in otherwise-static markup, acting on plain DOM
  elements/classes — so this section is still **plain server-rendered
  markup**, no `relative`/min-height wrapper, same as the headline above it.

## Motion

- Anything continuously scroll-linked (position/progress tracked as you scroll)
  should be pure CSS (transforms/keyframes), not a `scroll` event listener —
  earlier JS-driven scroll interceptors caused real scroll-capture/jank bugs. A
  one-shot "has this scrolled into view yet" check is different and is fine in JS
  via `IntersectionObserver` (not a `scroll` listener) — `HighlightVideoSection`
  (autoplay-on-view) does this; reuse that technique rather than a scroll
  listener or a scroll-reveal library for anything that only needs to fire once.
- There's no animation library in this project (no Framer Motion/`motion`,
  despite older notes here once claiming otherwise — checked `package.json`
  directly) — don't add one speculatively; CSS plus the odd plain JS listener
  (`IntersectionObserver` above) has covered every case so far.
- If a future feature genuinely needs pointer-reactive motion (parallax-on-
  cursor, not scroll-linked — nothing in the app currently does this, an
  earlier hero treatment tried it and was dropped): the pattern to reuse is a
  plain `mousemove` listener (rAF-throttled), feature-detected to
  mouse-capable devices only (`(hover: hover) and (pointer: fine)`), that just
  sets an element's inline `transform` as a target — let a CSS `transition:
  transform` on that element do the actual smoothing/easing, rather than
  hand-rolling a requestAnimationFrame lerp loop.
- **No decorative animations, with two deliberate, explicit exceptions.** No
  scroll-reveal library, no popup open/close motion (Dialog/Sheet/DropdownMenu/
  Tooltip appear instantly; the `tw-animate-css` package was removed). Plain hover
  color transitions, loading spinners (`animate-spin`) and the page-loading bar are
  fine, and so is any other `transition` with a real functional purpose (hover or
  otherwise) — not just decoration. The two actual exceptions:
  1. The hero's WCA event sticker cycle (`EventStickerCycle`, a CSS `animation`
     loop, runs forever).
  2. The hero's one-time word-by-word headline reveal (`.hero-reveal`, CSS
     `animation`, runs once on load).

  The hero photo grid's own motion-like moments — its "view more" reveal and
  its per-load reshuffle — are deliberately *not* a third exception: the
  reveal is a checkbox/label pair (appears instantly, no `animation`) and
  the reshuffle script only changes *which* photos render, not how they
  render.
  `e2e/theme.spec.ts`'s "no entrance or scroll-reveal animations" test
  specifically polices CSS `animation` (and a `data-reveal` attribute from an
  old scroll-reveal library) — it exempts `.event-sticker-cycle` and
  `.hero-reveal` by selector. Don't reintroduce a third exception without
  very good reason — these two are deliberate, not a loophole to add more
  through.
- The site-wide background is `DotGrid` (`src/components/layout/dot-grid.astro`,
  rendered once in `Layout.astro`): a static, fixed CSS grid of tiny dots
  (`.dot-grid` in `global.css`, 12px pitch, ~1px dots in `--foreground` at low
  opacity, ~5% — faint and even everywhere so it never competes with text). No
  canvas, script, mask or animation — keep it that way; it's texture.

## Mock data

Every page/component reads from `src/lib/mock-data.ts` — never inline fixture data in
a component. This keeps the eventual swap to real D1 queries (Phase 2 of the
migration) a one-line change per page.

## Verification after any visual change

```bash
npx tsc --noEmit
npm run build
# grep dist/client/**/*.html for the markup you expect, e.g. row counts, class names
rm -rf dist
```
