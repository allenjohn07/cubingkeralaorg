// Shared text styles, so every page uses the same sizes for the same role.
// Use these instead of hand-writing size classes on headings/descriptions.

/** Every page's <h1> — including the landing hero. */
export const PAGE_TITLE = "text-3xl font-semibold tracking-tight md:text-5xl";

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

/** Every inline text link ("View all …", "Google Maps", links in
 *  competition info). Muted by default, brightening on hover — the same
 *  treatment as NAVBAR_LINK_CLASS and the Learn page's resource list, and
 *  the reason links sit muted rather than at full `text-foreground`:
 *  `--primary` is a neutral tone ≈ `--foreground`, so a link that starts at
 *  foreground has nowhere to go on hover and reads as having no hover at
 *  all. Button's `link` variant uses the same treatment. */
export const TEXT_LINK = "text-muted-foreground transition-colors hover:text-primary";

/** Dropdown triggers (rankings event/round, admin role) — a bordered
 *  control, same shape and hover as `Button variant="outline" size="sm"`,
 *  so selectors read as the same family of controls as Refresh/Join. */
export const LINK_TRIGGER =
  "inline-flex h-6.5 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-input bg-background px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:border-foreground/15 hover:bg-accent hover:text-accent-foreground focus-visible:ring-1 focus-visible:ring-ring";
