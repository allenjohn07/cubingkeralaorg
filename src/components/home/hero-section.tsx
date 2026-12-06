import { NAVBAR_CONTAINER_CLASS } from "@/components/layout/navbar/layout";
import { WHATSAPP_GROUP_URL } from "@/config/social";
import { DESCRIPTION_TEXT, PAGE_TITLE } from "@/lib/typography";
import { EventStickerCycle } from "./event-sticker-cycle";
import { Button } from "../ui/button";

export type HeroNext = { id: string; name: string } | null;


// linear.app-style hero: a large, left-aligned headline on the container
// edge, then one row with the description on the left and a single
// "what's new" link on the right — here the next competition (live data),
// falling back to the WhatsApp group when nothing is announced.
export type HeroStats = { memberCount: number; competitionsHeld: number };

/** Staggered start for the n-th revealed piece of the hero. */
const REVEAL_STEP_MS = 70;
function reveal(index: number) {
  return { animationDelay: `${index * REVEAL_STEP_MS}ms` };
}

export default function HeroSection({ next, stats }: { next: HeroNext; stats: HeroStats }) {
  return (
    <section className={`${NAVBAR_CONTAINER_CLASS} pt-20 sm:pt-28 lg:pt-32`}>
      {/* Small stats pill above the headline (where linear.app shows its
          announcement pill) — live counts from the database. A rounded pill with
          a hairline border. */}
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
      {/* linear.app-style reveal: each word (and the sticker) blur-fades up
          in turn, once, on load (.hero-reveal in global.css). The WCA event
          stickers pop in one after another before "Rubik's" — sized in em
          so they scale with the headline; decorative. */}
      <h1 className={`${PAGE_TITLE} lg:whitespace-nowrap`}>
        <span className="hero-reveal" style={reveal(0)}>The</span>{" "}
        <EventStickerCycle className="hero-reveal size-[1.1em] -translate-y-[0.06em] align-middle" style={reveal(1)} />{" "}
        <span className="text-primary">
          <span className="hero-reveal" style={reveal(2)}>Rubik&apos;s</span>{" "}
          <span className="hero-reveal" style={reveal(3)}>Cube</span>
        </span>{" "}
        <span className="hero-reveal" style={reveal(4)}>community</span>{" "}
        <span className="hero-reveal" style={reveal(5)}>in</span>{" "}
        <span className="hero-reveal" style={reveal(6)}>Kerala</span>
      </h1>
      <div
        className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <p className={`hero-reveal max-w-xl ${DESCRIPTION_TEXT}`} style={reveal(8)}>
          Home to cubers from all the districts in Kerala. <br/> Competitions, rankings, and everything
          happening in the community.
        </p>
      </div>
    </section>
  );
}
