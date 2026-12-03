import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Pastel "sticker" icons for the cube community (from the Cube Community
// Icons set): each icon is drawn twice — first with a thick pastel stroke +
// fill (the sticker outline), then as thin dark line art on top. The dark
// lines sit on the pastel, so they read on both light and dark themes.
// Plain inline SVG, no hydration needed. Static: no hover animation (the
// site has no decorative motion).

const ART = {
  cube: (
    <>
      <path d="M12 4.5 20 9v9l-8 4.5L4 18V9l8-4.5Z" />
      <path d="M4.3 9.1 12 13.5l7.7-4.4M12 13.5v9" />
      <path d="m8 6.8 8 4.5M8 11.2v4.1M16 11.2v4.1" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4.5h8v5.2c0 3-1.7 5-4 5s-4-2-4-5V4.5Z" />
      <path d="M8 6H5v2.2c0 2.3 1.3 3.7 3.5 3.8M16 6h3v2.2c0 2.3-1.3 3.7-3.5 3.8M12 14.7v4M8.5 20h7M10 18.7h4" />
      <path d="m12 6 .7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2L12 6Z" />
    </>
  ),
  stopwatch: (
    <>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M10 3.5h4M12 3.5v2M17.5 7.5 19 6M12 13l3-3M12 13v-4" />
      <path d="M9 20.2h6" />
    </>
  ),
  podium: <path d="M4 12h5v8H4zM9.5 7h5v13h-5zM15 14h5v6h-5z" />,
  people: (
    <>
      <circle cx="9" cy="8" r="2.7" />
      <circle cx="17" cy="9" r="2.2" />
      <path d="M3.8 19c.3-3.1 2.1-5 5.2-5s4.9 1.9 5.2 5H3.8ZM14.2 14.7c3.7-.9 6.1.8 6.4 3.8h-4.7" />
    </>
  ),
  pin: (
    <>
      <path d="M19 10.2c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  calendar: (
    <>
      <rect x="4.5" y="6.5" width="15" height="14" rx="2" />
      <path d="M8 4v5M16 4v5M4.5 10.5h15M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  medal: (
    <>
      <circle cx="12" cy="14" r="5.5" />
      <path d="m8.5 9 1-5h5l1 5M10 14l1.3 1.3L14.5 12" />
      <path d="m8.8 18.5-1 3 4.2-2 4.2 2-1-3" />
    </>
  ),
  shuffle: (
    <path d="M4 7h2.5c4.5 0 6.5 10 11 10H20M17 14l3 3-3 3M4 17h2.5c1.8 0 3-1.6 4-3.5M14 8.5c1-1 2-1.5 3.5-1.5H20M17 4l3 3-3 3" />
  ),
} satisfies Record<string, ReactNode>;

/** Each icon's pastel sticker color and its playful tilt, as in the set. */
const STYLE: Record<StickerIconName, { color: string; rotate: number }> = {
  cube: { color: "#8be47d", rotate: -9 },
  trophy: { color: "#ffe074", rotate: 8 },
  stopwatch: { color: "#75c7f0", rotate: -7 },
  podium: { color: "#c3a6e8", rotate: 9 },
  people: { color: "#fc8da7", rotate: -10 },
  pin: { color: "#fca789", rotate: 11 },
  calendar: { color: "#a9d8c5", rotate: -8 },
  medal: { color: "#f4b6d2", rotate: 8 },
  shuffle: { color: "#b8c5f5", rotate: -8 },
};

export type StickerIconName = keyof typeof ART;

export function StickerIcon({
  name,
  className,
  label,
}: {
  name: StickerIconName;
  className?: string;
  /** Accessible name; omit when the icon sits next to a visible label. */
  label?: string;
}) {
  const { color, rotate } = STYLE[name];
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("size-12 shrink-0 overflow-visible", className)}
      style={{ transform: `rotate(${rotate}deg)` }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* Sticker outline: thick pastel stroke + fill behind the line art. */}
      <g fill={color} stroke={color} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
        {ART[name]}
      </g>
      {/* Line art. */}
      <g fill="none" stroke="#24262b" strokeWidth={1.65} strokeLinejoin="round" strokeLinecap="round">
        {ART[name]}
      </g>
    </svg>
  );
}
