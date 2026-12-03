import { NAVBAR_CONTAINER_CLASS } from "@/components/layout/navbar/layout";
import { cn } from "@/lib/utils";

export type WallPhoto = { src: string; srcSet: string; alt: string };

// Each column drifts at its own pace, alternating direction, so the wall
// never moves in lockstep.
const COLUMNS = [
  { durationSeconds: 46, reverse: false },
  { durationSeconds: 58, reverse: true },
  { durationSeconds: 50, reverse: false },
  { durationSeconds: 62, reverse: true },
  { durationSeconds: 54, reverse: false },
];

/** Columns shown on phones; the rest appear from `md` up. */
const MOBILE_COLUMNS = 3;

/** Minimum tiles in one loop copy of a column. A copy must be taller than
 *  the frame or the loop shows a gap — with five columns some get only two
 *  photos, which on a phone is shorter than the frame — so short columns
 *  repeat their photos until a copy has at least this many tiles. */
const MIN_TILES_PER_COPY = 6;

/** Splits photos round-robin into the wall's columns (so a newly added photo
 *  lands in whichever column has fewest). */
export function toWallColumns(photos: WallPhoto[]): WallPhoto[][] {
  return COLUMNS.map((_, column) => photos.filter((_, index) => index % COLUMNS.length === column));
}

// The photo wall under the hero: five columns of community photos (three on
// phones) drifting slowly up and down, alternating direction, inside a frame
// that fades out at the top and bottom — a vertical take on a marquee, in the
// slot where linear.app shows its product screenshot. Pure CSS
// (.photo-wall-column in global.css): no script, nothing to hydrate, static
// under reduced motion. Each column's loop copy is rendered twice so a
// translateY(-50%) loop lands exactly where the second copy starts.
export function PhotoWall({ columns }: { columns: WallPhoto[][] }) {
  if (columns.every((column) => column.length === 0)) return null;

  return (
    // Fixed height, deliberately taller than what's left of the first
    // screen under the hero, so the wall runs past the fold (linear.app's
    // product-shot effect).
    <section className={`${NAVBAR_CONTAINER_CLASS} mt-12 sm:mt-16`}>
      <div
        className="photo-wall grid h-[28rem] grid-cols-3 grid-rows-[1fr] gap-2.5 overflow-hidden sm:h-[36rem] lg:h-[42rem] md:grid-cols-5"
      >
        {columns.map((photos, column) => {
          if (photos.length === 0) return null;
          const { durationSeconds, reverse } = COLUMNS[column];
          const repeats = Math.ceil(MIN_TILES_PER_COPY / photos.length);
          const copy = Array.from({ length: repeats }, () => photos).flat();
          return (
            // relative + an absolutely positioned track: the (very tall) drifting
            // column must not give the grid its height — the wall's height
            // comes only from the space left on the first screen.
            <div key={column} className={cn("relative min-w-0", column >= MOBILE_COLUMNS && "hidden md:block")}>
              <div
                className={cn("photo-wall-column absolute inset-x-0 top-0 flex flex-col", reverse && "photo-wall-column-reverse")}
                style={{ animationDuration: `${durationSeconds}s` }}
              >
                {[...copy, ...copy].map((photo, index) => {
                  // Only the first appearance of each photo is announced to
                  // screen readers; repeats are decorative.
                  const repeat = index >= photos.length;
                  // Alternate tall and landscape tiles, offset per column, for
                  // a masonry rhythm that crops the (mostly 16:9) photos less.
                  // Keyed on position within one copy so the second copy
                  // matches and the loop seam stays exact.
                  const tall = ((index % copy.length) + column) % 2 === 0;
                  return (
                    // pb-2.5 (not a flex gap) so the -50% loop point includes
                    // the spacing after the last tile and the seam is exact.
                    <div key={`${photo.src}-${index}`} className="pb-2.5" aria-hidden={repeat || undefined}>
                      <div
                        className={cn(
                          "relative overflow-hidden rounded-lg border border-border bg-muted",
                          tall ? "aspect-[4/5]" : "aspect-[4/3]",
                        )}
                      >
                        <img
                          src={photo.src}
                          srcSet={photo.srcSet || undefined}
                          sizes="(min-width: 768px) 20vw, 33vw"
                          alt={repeat ? "" : photo.alt}
                          loading={index < 2 ? "eager" : "lazy"}
                          decoding="async"
                          className="size-full object-cover"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
