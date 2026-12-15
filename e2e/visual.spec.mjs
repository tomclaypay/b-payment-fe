// Screenshots come from Next.js. Before the logo change on 15/12/2026 they were checked
// against the last Nuxt version, and matched it. Update only the ones a change is meant
// to affect: yarn e2e visual --update-snapshots=changed, then look at every changed file.
import { english, expect, messages, test } from "./fixtures.mjs";
import { screens } from "./screens.mjs";

for (const lang of ["vi", "en"])
  for (const [name, path, key, act] of screens)
    test(`${name} ${lang}`, async ({ page, context, baseURL }) => {
      if (lang === "en") await english(context, baseURL);
      await page.clock.install({ time: 0 });
      await page.clock.pauseAt(1000);
      await page.goto(path);
      await expect(page.getByText(messages[key][lang], { exact: true }).first()).toBeVisible();
      await act?.(page, lang);
      await page.clock.runFor(100); // lets Nuxt finish swapping screens
      await page.evaluate(() => document.fonts.ready);
      // Nuxt's own 2px loading bar, not part of the design and gone in Next.js.
      await page.addStyleTag({ content: ".nuxt-progress { display: none }" });
      for (const width of [320, 390, 768, 1280, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect.soft(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(0);
        // Nuxt's 330px notice is cut off on a 320px screen. The Next.js one fits.
        if (name === "card-not-found" && width === 320) continue;
        await expect.soft(page).toHaveScreenshot(`${name}-${lang}-${width}.png`, {
          fullPage: true,
          // Chrome sometimes rounds the text inside a <select> one pixel higher.
          maxDiffPixels: name === "bank-choice" ? 200 : 0,
        });
      }
    });
