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
      <h1
        className={`${PAGE_TITLE} lg:whitespace-nowrap`}
      >
        {/* WCA event stickers popping in one after another, before
            "Rubik's" — sized in em so they scale with the headline;
            decorative (the text reads the same). */}
        The{" "}
        <EventStickerCycle className="size-[1.1em] -translate-y-[0.06em] align-middle" />{" "}
        <span className="text-primary">Rubik&apos;s Cube</span> community in Kerala
      </h1>
      <div
        className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
      >
        <p className={`max-w-xl ${DESCRIPTION_TEXT}`}>
          Home to cubers from all the districts in Kerala. <br/> Competitions, rankings, and everything
          happening in the community.
        </p>
      </div>
    </section>
  );
}
