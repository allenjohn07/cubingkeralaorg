import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { WCA_EVENT_STICKERS, WCA_STICKER_FILTER } from "./wca-event-stickers";

/** Seconds each event's sticker stays up before the next pops in. Keep in
 *  sync with the `event-sticker-pop` keyframes in global.css, which are laid
 *  out for exactly WCA_EVENT_STICKERS.length (17) slots. */
const SLOT_SECONDS = 2.2;

// The WCA event stickers popping in one after another, inline in the hero
// headline. Pure CSS: every sticker sits in the same slot and runs the same
// keyframe cycle (pop in → hold → shrink out), offset by one slot each, so
// exactly one is visible at a time. No script, nothing to hydrate. Under
// reduced motion only the first (3×3×3) shows, static. Decorative — the
// headline reads the same without it.
export function EventStickerCycle({ className, style }: { className?: string; style?: CSSProperties }) {
  const cycleSeconds = SLOT_SECONDS * WCA_EVENT_STICKERS.length;

  return (
    <span aria-hidden className={cn("event-sticker-cycle relative inline-block", className)} style={style}>
      {/* The shared white-outline + shadow filter the stickers reference. */}
      <svg width="0" height="0" className="absolute" dangerouslySetInnerHTML={{ __html: `<defs>${WCA_STICKER_FILTER}</defs>` }} />
      {WCA_EVENT_STICKERS.map((sticker, index) => (
        <span
          key={sticker.label}
          className="event-sticker absolute inset-0"
          style={{ animationDuration: `${cycleSeconds}s`, animationDelay: `${index * SLOT_SECONDS}s` }}
        >
          <svg
            viewBox="0 0 64 64"
            className="size-full overflow-visible"
            style={{ transform: `rotate(${sticker.rotate}deg)` }}
            dangerouslySetInnerHTML={{ __html: sticker.svg }}
          />
        </span>
      ))}
    </span>
  );
}
