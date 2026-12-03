// Shared text styles, so every page uses the same sizes for the same role.
// Use these instead of hand-writing size classes on headings/descriptions.

/** Every page's <h1> — including the landing hero. */
export const PAGE_TITLE = "text-4xl font-semibold tracking-tight md:text-5xl";

/** A major section of a page (landing sections, Learn's sections). */
export const SECTION_TITLE = "text-2xl font-semibold tracking-tight md:text-3xl";

/** A heading inside a section: panels and blocks ("Event details",
 *  "Results", "Personal records", "Upcoming competitions", …). */
export const SUBSECTION_TITLE = "text-lg font-semibold tracking-tight";

/**
 * The one text style for descriptions site-wide — the muted paragraph under
 * a heading (the landing hero's "Home to cubers from all the districts…",
 * section intros, page subtitles). Use it for any new description so they
 * all stay the same size. (`text-base` also follows the desktop root
 * scale-up in global.css.)
 */
export const DESCRIPTION_TEXT = "text-base text-muted-foreground";

/** Every inline text link that underlines on hover ("View all …", "Google
 *  Maps", links in competition info) — same color and underline offset.
 *  Button's `link` variant uses the same treatment. */
export const TEXT_LINK = "text-primary underline-offset-4 hover:underline";

/** Dropdown triggers styled as links (rankings event/round, admin role):
 *  same colour, weight and hover underline as the link-style Buttons. */
export const LINK_TRIGGER =
  "inline-flex shrink-0 cursor-pointer items-center text-sm font-medium text-primary underline-offset-4 outline-none hover:underline focus-visible:underline";
