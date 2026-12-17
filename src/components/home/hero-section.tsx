import type React from "react";
import { NAVBAR_CONTAINER_CLASS } from "@/components/layout/navbar/layout";
import { DESCRIPTION_TEXT, PAGE_TITLE, TEXT_LINK } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { EventStickerCycle } from "./event-sticker-cycle";

export type HeroNext = { id: string; name: string } | null;

// A centered headline and description, then a bento mosaic of community
// photos underneath — mostly 1×1 cells with a couple of bigger 2×2 ones
// (no hover tricks, no parallax, no marquee, and — per feedback that the
// slide transition itself was the problem, not the layout — no
// auto-cycling either: each tile just shows one static photo). Whatever
// doesn't fit in the mosaic is one click away via two plain <button>s
// ("view more" at the top, "show fewer" at the bottom of the revealed
// grid) wired up by a tiny inline script (HERO_PHOTO_SCRIPT below).
// A checkbox+<label> hack was tried first, but a real, already-visible
// <button> is what actually fixes the bug that sank it: focusing the
// hidden (clip-path, 1×1px, position:absolute) checkbox made the browser
// scroll the whole page to the very top, because an off-screen/clipped
// absolutely-positioned element's focus-scroll target resolves incorrectly
// in Chromium — confirmed empirically (a static-position or genuinely
// visible element doesn't trigger it). A normal button that's already
// fully visible when clicked never needs scrolling into view, so the bug
// class doesn't apply at all. So the whole library is reachable from the
// landing page without a scroll back up to collapse it, and without any
// scroll jump when opening it.
//
// Which photos land in the mosaic vs. behind "view more" is reshuffled on
// every *browser* page load, not every server render — this page is one
// of worker.ts's CACHEABLE_PATTERNS (edge-cached up to 60s fresh / 24h
// stale for anonymous visitors), so a server-side Math.random() would get
// frozen into that cached response and show the same "random" set to
// every visitor for most of a day, not "every time the page loads" like
// the shuffle is supposed to. A small inline <script> (same is:inline-
// equivalent pattern as Layout.astro's anti-FOUC theme script — plain
// vanilla JS, not a React island) reorders the already-rendered tile
// elements in the visitor's own browser on every load instead, which is
// unaffected by any server/edge cache. Each photo's real src/srcset always
// ships in the HTML, so the mosaic renders with or without that script.
export type HeroStats = { memberCount: number; competitionsHeld: number };
export type HeroPhoto = { src: string; srcSet: string; alt: string };

/** How many photos the initial mosaic shows; the rest go behind "view
 *  more". Not meant to divide evenly into the bento layout's columns —
 *  an organic, not-quite-full last row is normal for this style. */
const FEATURED_COUNT = 12;
/** Which tile indices (within the featured set) get the big 2×2 bento
 *  cell — spread out, not clustered, so the mosaic reads as deliberate
 *  rather than random. The rest are plain 1×1. Picked by position, not by
 *  photo content: which actual photo lands in which position is shuffled
 *  client-side (see HERO_PHOTO_SCRIPT below), so there's no "best
 *  photo" signal to design around server-side anyway. */
const LARGE_TILE_INDICES = new Set([0, 7]);

const PHOTO_TILE_CLASS = "aspect-square overflow-hidden rounded-xl border border-border bg-muted";
const PHOTO_IMG_CLASS = "hero-photo-img size-full object-cover";
const PHOTO_SIZES = "(min-width: 1024px) 13rem, (min-width: 640px) 10rem, 7rem";
const PHOTO_SIZES_LARGE = "(min-width: 1024px) 27rem, (min-width: 640px) 21rem, 15rem";
/** Shared by both the featured mosaic and the revealed "rest" one, so the
 *  two always stay the same width/columns/tile style — same grid (even
 *  column counts + dense packing for the bento effect), just a different
 *  set of photos. */
const PHOTO_GRID_CLASS = "hero-grid grid w-full grid-cols-2 grid-flow-row-dense gap-1 sm:grid-cols-4 sm:gap-2 lg:grid-cols-6";

function PhotoGrid({ photos, className }: { photos: HeroPhoto[]; className?: string }) {
  if (photos.length === 0) return null;
  return (
    <div className={cn(PHOTO_GRID_CLASS, className)}>
      {photos.map((photo, index) => {
        const isLarge = LARGE_TILE_INDICES.has(index);
        return (
          <div key={photo.src} className={cn(PHOTO_TILE_CLASS, isLarge && "col-span-2 row-span-2")}>
            <img
              src={photo.src}
              srcSet={photo.srcSet || undefined}
              sizes={isLarge ? PHOTO_SIZES_LARGE : PHOTO_SIZES}
              alt={photo.alt}
              loading="lazy"
              decoding="async"
              className={PHOTO_IMG_CLASS}
            />
          </div>
        );
      })}
    </div>
  );
}

/** Runs once per real page load, in the visitor's own browser — Fisher-Yates
 *  shuffles the tile elements themselves (across both grids, so which photos
 *  are featured vs. behind "view more" varies per load), re-appends them in
 *  the new order, then re-applies the positional bento classes and `sizes`
 *  so the mosaic's *shape* stays identical while its contents move.
 *
 *  It deliberately moves NODES and never touches `src`/`srcset`. Two earlier
 *  versions of this got it wrong, in opposite directions:
 *  - Swapping `src`/`srcset` between already-rendered images re-points an
 *    element the browser may already be fetching, aborting that request and
 *    restarting it — the cause of intermittently-blank tiles on reload and
 *    on Astro view-transition soft navs (e.g. clicking the logo).
 *  - Holding the URLs in `data-src` and letting this script assign the real
 *    `src` fixed that, but made every photo depend on this script running:
 *    any load where it didn't (or where an image 404'd/stalled) left a tile
 *    permanently blank, with nothing to fall back to.
 *  Moving nodes has neither failure mode. The real `src`/`srcset` ship in the
 *  HTML, so the preload scanner starts fetching immediately and the photos
 *  render even if this script never runs at all — the shuffle is pure
 *  progressive enhancement, and a moved element keeps whatever it had
 *  already loaded.
 *
 *  Plain vanilla JS via dangerouslySetInnerHTML (same reason
 *  EventStickerCycle embeds raw SVG the same way): this is static,
 *  non-hydrated markup, so there's no React tree on the client to hand
 *  this logic to — a plain inline script is the only way to run anything
 *  here at all, same as Layout.astro's own anti-FOUC theme script. */
const HERO_PHOTO_SCRIPT = `(function () {
  var LARGE = ${JSON.stringify([...LARGE_TILE_INDICES])};
  var SIZES = ${JSON.stringify(PHOTO_SIZES)};
  var SIZES_LARGE = ${JSON.stringify(PHOTO_SIZES_LARGE)};

  function shufflePhotos() {
    var grids = document.querySelectorAll(".hero-grid");
    if (!grids.length) return;
    // Guard so the double init() on first load doesn't shuffle twice; a
    // swapped-in DOM arrives without the marker and shuffles again.
    if (grids[0].getAttribute("data-ck-shuffled") === "1") return;

    var tiles = [];
    var counts = [];
    for (var g = 0; g < grids.length; g++) {
      grids[g].setAttribute("data-ck-shuffled", "1");
      counts.push(grids[g].childElementCount);
      for (var k = 0; k < grids[g].children.length; k++) tiles.push(grids[g].children[k]);
    }

    for (var i = tiles.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = tiles[i];
      tiles[i] = tiles[j];
      tiles[j] = t;
    }

    // Re-appending an existing node moves it; the image it holds keeps
    // whatever it has already fetched, so nothing reloads.
    var at = 0;
    for (var g2 = 0; g2 < grids.length; g2++) {
      for (var n = 0; n < counts[g2]; n++) grids[g2].appendChild(tiles[at++]);
    }

    // The 2x2 cells belong to grid positions, not to particular photos, so
    // re-apply them (and the matching \`sizes\`) after the move.
    for (var g3 = 0; g3 < grids.length; g3++) {
      var kids = grids[g3].children;
      for (var p = 0; p < kids.length; p++) {
        var big = LARGE.indexOf(p) !== -1;
        kids[p].classList.toggle("col-span-2", big);
        kids[p].classList.toggle("row-span-2", big);
        var img = kids[p].querySelector("img");
        if (img) img.setAttribute("sizes", big ? SIZES_LARGE : SIZES);
      }
    }
  }

  function wireToggle() {
    var more = document.getElementById("hero-photos-more");
    var less = document.getElementById("hero-photos-less");
    var rest = document.getElementById("hero-photos-rest");
    if (!more || !less || !rest) return;
    // Marker lives on the element, not in a module flag, so the buttons that
    // arrive with a swapped-in DOM get wired even though this script won't
    // re-execute — and the ones already wired never get a second listener.
    if (more.getAttribute("data-ck-bound") === "1") return;
    more.setAttribute("data-ck-bound", "1");
    more.addEventListener("click", function () {
      rest.classList.remove("hidden");
      more.parentElement.classList.add("hidden");
    });
    less.addEventListener("click", function () {
      rest.classList.add("hidden");
      more.parentElement.classList.remove("hidden");
    });
  }

  function init() {
    try { shufflePhotos(); } catch (e) {}
    try { wireToggle(); } catch (e) {}
  }

  init();
  // Astro's ClientRouter stamps this inline script with data-astro-exec after
  // its first run and never re-executes it, so on every soft navigation back
  // to "/" (clicking the logo, say) the swapped-in hero would otherwise get no
  // shuffle and dead "view more"/"show fewer" buttons. document survives those
  // swaps, so one listener here re-runs init() against each new DOM.
  document.addEventListener("astro:page-load", init);
})();`;

/** Staggered start for the n-th revealed piece of the hero. */
const REVEAL_STEP_MS = 70;
function reveal(index: number) {
  return { animationDelay: `${index * REVEAL_STEP_MS}ms` };
}

export default function HeroSection({
  next,
  stats,
  photos,
  children,
}: {
  next: HeroNext;
  stats: HeroStats;
  photos: HeroPhoto[];
  /** The Join/Refresh actions, passed as slot children from index.astro so
   *  they sit between the description and the photo grid. They have to come
   *  in as children rather than a prop: Astro renders slot children through
   *  its own pipeline (so a nested `client:load` island still hydrates),
   *  whereas islands handed over in a prop reach React as an unrenderable
   *  internal object and blow up the whole SSR render. */
  children?: React.ReactNode;
}) {
  // Deterministic order here on purpose — see the top-of-file comment.
  // The actual shuffling happens client-side, after render.
  const featured = photos.slice(0, FEATURED_COUNT);
  const rest = photos.slice(FEATURED_COUNT);

  return (
    // Plain static markup, same as the headline above it — nothing here
    // needs to hydrate, so (unlike every earlier photo treatment) there's
    // no separate client:load island at all for this section anymore.
    <section className={`${NAVBAR_CONTAINER_CLASS} flex flex-col items-center pt-16 text-center sm:pt-20 lg:pt-24`}>
      {/* Small stats pill above the headline — live counts from the
          database. A rounded pill with a hairline border. */}
      <div className="mb-6 flex items-center gap-3">
        <p className="inline-flex h-8 items-center gap-2 rounded-full border border-input bg-background px-3 text-xs font-medium text-muted-foreground">
          <span>
            <span className="text-foreground tabular-nums">{stats.memberCount}</span> members
          </span>
          <span aria-hidden className="text-muted-foreground/50">·</span>
          <span>
            <span className="text-foreground tabular-nums">{stats.competitionsHeld}</span> competitions held
          </span>
        </p>
      </div>
      {/* Word-by-word reveal: each word (and the sticker) blur-fades up in
          turn, once, on load (.hero-reveal in global.css). The WCA event
          stickers pop in one after another before "Rubik's" — sized in em
          so they scale with the headline; decorative. PAGE_TITLE's own
          text-4xl/md:text-5xl is kept as-is (not shrunk) — wrapping to two
          lines on phones/tablets is normal and expected; forcing a long
          phrase onto one line there previously meant shrinking it down to
          ~body-text size to avoid overflow, which undercut the heading
          hierarchy (a title shouldn't read the same size as the paragraph
          under it). `max-w-3xl` keeps the wrapped version's line breaks
          sensible; nowrap only kicks in at `xl:` (1280px container), the
          point where PAGE_TITLE's own size has enough room to fit this
          phrase on one line without any extra shrinking. */}
      <h1 className={cn(PAGE_TITLE, "max-w-3xl xl:max-w-none xl:whitespace-nowrap")}>
        <span className="hero-reveal" style={reveal(0)}>The</span>{" "}
        <EventStickerCycle className="hero-reveal size-[1.1em] translate-y-[-0.06em] align-middle" style={reveal(1)} />{" "}
        <span className="text-primary">
          <span className="hero-reveal" style={reveal(2)}>Rubik&apos;s</span>{" "}
          <span className="hero-reveal" style={reveal(3)}>Cube</span>
        </span>{" "}
        <span className="hero-reveal" style={reveal(4)}>community</span>{" "}
        <span className="hero-reveal" style={reveal(5)}>in</span>{" "}
        <span className="hero-reveal" style={reveal(6)}>Kerala</span>
      </h1>
      <p className={`hero-reveal mt-6 ${DESCRIPTION_TEXT}`} style={reveal(8)}>
        Home to cubers from all the districts in Kerala.
      </p>
      {children && <div className="mt-9 flex flex-wrap items-center justify-center gap-3">{children}</div>}
      {/* A bento mosaic, not a uniform grid: most tiles are a plain 1×1
          cell, a couple are a bigger 2×2 cell (LARGE_TILE_INDICES).
          `grid-flow-row-dense` is what makes this safe to hand-place
          without manually computing coordinates — the dense packing
          algorithm back-fills the small tiles around the big ones so
          there's no hole left behind a 2×2 cell. Even column counts at
          every breakpoint (2 → 4 → 6) so a 2-wide cell always divides
          cleanly into a row. Full width, same ~87.5rem cap as the rest of
          the page. */}
      <PhotoGrid photos={featured} className="mt-10 sm:mt-14" />
      {rest.length > 0 && (
        // Two real, already-visible buttons (not a hidden-checkbox hack —
        // see the top-of-file comment for why), toggled by
        // HERO_PHOTO_SCRIPT below. The opener stays at the top,
        // aligned/styled the same as the homepage's other "View all X →"
        // preview links (self-start + text-left override the hero's own
        // centered layout); "show fewer" — same alignment/style — sits at
        // the bottom of the revealed grid instead of requiring a scroll
        // back up to collapse it.
        <>
          <p className="mt-4 w-full max-w-2xl self-start text-left text-sm">
            <button type="button" id="hero-photos-more" className={cn(TEXT_LINK, "cursor-pointer")}>
              View {rest.length} more photo{rest.length === 1 ? "" : "s"} →
            </button>
          </p>
          <div id="hero-photos-rest" className="hidden w-full">
            <PhotoGrid photos={rest} className="mt-4" />
            <p className="mt-4 w-full max-w-2xl self-start text-left text-sm">
              <button type="button" id="hero-photos-less" className={cn(TEXT_LINK, "cursor-pointer")}>
                Show fewer photos
              </button>
            </p>
          </div>
        </>
      )}
      {(featured.length > 0 || rest.length > 0) && (
        <script dangerouslySetInnerHTML={{ __html: `${HERO_PHOTO_SCRIPT}` }} />
      )}
    </section>
  );
}
