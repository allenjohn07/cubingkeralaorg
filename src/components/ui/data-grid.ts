/** Shared 1px grid for competitions, rankings, and members tables. */
export const DATA_GRID_WRAP =
  "overflow-hidden rounded-md border-l border-t border-border";

export const DATA_GRID_TABLE = "w-full border-collapse text-sm";

export const DATA_GRID_ROW = "border-b-0 hover:bg-transparent";

/** Cells are muted by default so a row reads as one consistent tone: the
 *  name links inside are muted too (they brighten to `text-primary` on
 *  hover — see TEXT_LINK), and leaving the other columns at `text-foreground`
 *  made the plain data out-shout the links that are actually interactive. */
export const DATA_GRID_CELL =
  "border-b border-r border-border px-4 py-2.5 align-middle text-muted-foreground";

export const DATA_GRID_HEAD =
  "h-10 font-medium text-muted-foreground";

export const DATA_GRID_TOOLBAR =
  "border-b border-r border-border px-3 py-2";
