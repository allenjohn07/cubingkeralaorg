import { test, expect, type Page } from "@playwright/test";

// No login needed. Runs against BASE_URL like the other specs.

// Samples an element's colors on every animation frame right after the
// theme toggle is clicked. A seamless switch means the very first frame
// already shows the final colors — any in-between value is the flicker
// (a `transition-colors` element fading while the page around it snaps).
async function colorFramesAfterToggle(page: Page, selector: string) {
  return page.evaluate(async (sel) => {
    const el = document.querySelector(sel);
    const toggle = document.querySelector<HTMLButtonElement>('button[aria-label^="Switch to"]');
    if (!el || !toggle) throw new Error(`missing ${!el ? sel : "theme toggle"}`);
    const read = () => {
      const s = getComputedStyle(el);
      return `${s.color} | ${s.backgroundColor} | ${s.borderTopColor}`;
    };
    toggle.click();
    const frames: string[] = [];
    for (let i = 0; i < 20; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      frames.push(read());
    }
    return frames;
  }, selector);
}

for (const { path, selector, name } of [
  { path: "/members", selector: 'input[type="search"]', name: "members search box" },
  { path: "/competitions", selector: 'input[type="search"]', name: "competitions search box" },
  { path: "/rankings", selector: "main button[aria-haspopup]", name: "rankings event selector" },
]) {
  test(`theme switch is instant for the ${name}`, async ({ page }) => {
    await page.goto(path);
    await page.locator(selector).first().waitFor();
    // Twice: dark → light and light → dark.
    for (let i = 0; i < 2; i++) {
      const frames = await colorFramesAfterToggle(page, selector);
      expect(new Set(frames).size, `colors changed between frames:\n${frames.join("\n")}`).toBe(1);
    }
  });
}

test("rankings filter still drives both the subtitle and the table", async ({ page }) => {
  await page.goto("/rankings");
  const subtitle = page.getByText(/^Showing results for/);
  await expect(subtitle).toHaveText("Showing results for 3x3x3 single");
  const firstRowBefore = await page.locator("main tbody tr").first().innerText();

  await page.locator("main button[aria-haspopup]").first().click();
  await page.getByRole("menuitemradio", { name: "2x2x2" }).click();
  await expect(subtitle).toHaveText("Showing results for 2x2x2 single");
  await expect.poll(() => page.locator("main tbody tr").first().innerText()).not.toBe(firstRowBefore);
});

// The site has no decorative *entrance* animations: no scroll-reveal
// library, no popup open/close motion. (Loading spinners, the hero's WCA
// event sticker cycle and the hero headline reveal are the deliberate
// `animation` exceptions.) The hero's photo grid is static (each tile one
// photo, no auto-cycling) and its "view more photos" / "show fewer
// photos" are plain <button>s that toggle a `hidden` class via a tiny
// inline script — an instant show/hide, no `animation` on either, so
// neither needs an exception here. (The grid's photos do get reshuffled,
// but client-side on load via a plain <script>, not as a CSS animation —
// see hero-section.tsx.)
test("pages have no entrance or scroll-reveal animations", async ({ page }) => {
  for (const path of ["/", "/members", "/rankings", "/competitions", "/learn"]) {
    await page.goto(path);
    const animated = await page.evaluate(() =>
      [...document.querySelectorAll("main *")]
        .filter((el) => !el.closest(".event-sticker-cycle") && !el.closest(".hero-reveal"))
        .filter((el) => getComputedStyle(el).animationName !== "none")
        .map((el) => `${el.tagName}.${String(el.className).slice(0, 60)}`),
    );
    expect(animated, `animated elements on ${path}`).toEqual([]);
    expect(await page.locator("[data-reveal]").count(), `data-reveal on ${path}`).toBe(0);
  }
});
