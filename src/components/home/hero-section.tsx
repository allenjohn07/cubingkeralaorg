import { NAVBAR_CONTAINER_CLASS } from "@/components/layout/navbar/layout";
import { WHATSAPP_GROUP_URL } from "@/config/social";
import { DESCRIPTION_TEXT, PAGE_TITLE, TEXT_LINK } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { EventStickerCycle } from "./event-sticker-cycle";
import { Button } from "../ui/button";

export type HeroNext = { id: string; name: string } | null;

// A centered headline and description, then a bento mosaic of community
// photos underneath — mostly 1×1 cells with a couple of bigger 2×2 ones
// (no hover tricks, no parallax, no marquee, and — per feedback that the
// slide transition itself was the problem, not the layout — no
// auto-cycling either: each tile just shows one static photo). Whatever
// doesn't fit in the mosaic is one click away via two plain <button>s
// ("view more" at the top, "show fewer" at the bottom of the revealed
// grid) wired up by a tiny inline script (HERO_PHOTO_TOGGLE_SCRIPT below).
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
// vanilla JS, not a React island) re-shuffles the already-rendered
// .hero-photo-img elements' src/srcset/alt in the visitor's own browser
// on every load instead, which is unaffected by any server/edge cache.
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
 *  client-side (see HERO_PHOTO_SHUFFLE_SCRIPT below), so there's no "best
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
const PHOTO_GRID_CLASS = "hero-grid grid w-full grid-cols-2 grid-flow-row-dense gap-3 sm:grid-cols-4 sm:gap-4 lg:grid-cols-6";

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

/** Runs once per real page load, in the visitor's own browser — reads
 *  every rendered .hero-photo-img's current src/srcset/alt, Fisher-Yates
 *  shuffles that list, then writes it back onto the same elements in their
 *  new order. The bento layout's CSS (which tiles are 1×1 vs the big 2×2)
 *  is keyed to DOM *position*, not content, so this only ever changes
 *  which photo appears where — the mosaic shape itself never moves.
 *  Plain vanilla JS via dangerouslySetInnerHTML (same reason
 *  EventStickerCycle embeds raw SVG the same way): this is static,
 *  non-hydrated markup, so there's no React tree on the client to hand
 *  this logic to — a plain inline script is the only way to run anything
 *  here at all, same as Layout.astro's own anti-FOUC theme script. */
const HERO_PHOTO_SHUFFLE_SCRIPT = `(function () {
  try {
    var imgs = document.querySelectorAll(".hero-photo-img");
    var data = [];
    for (var i = 0; i < imgs.length; i++) {
      data.push({
        src: imgs[i].getAttribute("src"),
        srcset: imgs[i].getAttribute("srcset"),
        alt: imgs[i].getAttribute("alt"),
      });
    }
    for (var i = data.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = data[i];
      data[i] = data[j];
      data[j] = t;
    }
    for (var i = 0; i < imgs.length; i++) {
      imgs[i].setAttribute("src", data[i].src || "");
      if (data[i].srcset) {
        imgs[i].setAttribute("srcset", data[i].srcset);
      } else {
        imgs[i].removeAttribute("srcset");
      }
      imgs[i].setAttribute("alt", data[i].alt || "");
    }
  } catch (e) {}
})();`;

/** Wires up the two "view more" / "show fewer" buttons to show/hide the
 *  revealed photo grid. Plain vanilla JS for the same reason as the
 *  shuffle script above — nothing here is a React island to hand this to.
 *  Toggling a `hidden` class, not a React/CSS-only mechanism, is
 *  deliberate: see the top-of-file comment for why the earlier
 *  checkbox+<label> version caused a scroll-to-top bug that real,
 *  already-visible buttons don't have. */
const HERO_PHOTO_TOGGLE_SCRIPT = `(function () {
  try {
    var more = document.getElementById("hero-photos-more");
    var less = document.getElementById("hero-photos-less");
    var rest = document.getElementById("hero-photos-rest");
    if (!more || !less || !rest) return;
    more.addEventListener("click", function () {
      rest.classList.remove("hidden");
      more.parentElement.classList.add("hidden");
    });
    less.addEventListener("click", function () {
      rest.classList.add("hidden");
      more.parentElement.classList.remove("hidden");
    });
  } catch (e) {}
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
}: {
  next: HeroNext;
  stats: HeroStats;
  photos: HeroPhoto[];
}) {
  // Deterministic order here on purpose — see the top-of-file comment.
  // The actual shuffling happens client-side, after render.
  const featured = photos.slice(0, FEATURED_COUNT);
  const rest = photos.slice(FEATURED_COUNT);

  return (
    // Plain static markup, same as the headline above it — nothing here
    // needs to hydrate, so (unlike every earlier photo treatment) there's
    // no separate client:load island at all for this section anymore.
    <section className={`${NAVBAR_CONTAINER_CLASS} flex flex-col items-center pt-20 text-center sm:pt-28 lg:pt-32`}>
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
      <p className={`hero-reveal mt-6 max-w-xl ${DESCRIPTION_TEXT}`} style={reveal(8)}>
        Home to cubers from all the districts in Kerala. Competitions, rankings, and everything happening in the
        community.
      </p>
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
        // HERO_PHOTO_TOGGLE_SCRIPT below. The opener stays at the top,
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
        <script dangerouslySetInnerHTML={{ __html: `${HERO_PHOTO_SHUFFLE_SCRIPT}\n${HERO_PHOTO_TOGGLE_SCRIPT}` }} />
      )}
    </section>
  );
}
