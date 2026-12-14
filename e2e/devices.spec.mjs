import { expect, test } from "./fixtures.mjs";

// [name, width, height, QR next to the details]
const devices = [
  ["folded phone", 280, 653],
  ["small phone", 320, 568],
  ["phone", 390, 844],
  ["small phone on its side", 667, 375, true],
  ["phone on its side", 844, 390, true],
  ["unfolded phone", 720, 840, true],
  ["tablet", 820, 1180, true],
  ["tablet on its side", 1024, 768, true],
  ["laptop", 1366, 768, true],
  ["very wide screen", 3440, 1440, true],
];
const pages = [
  ["/bank?order=two", "dl"],
  ["/bank?order=big", "dl"],
  ["/virtuals?order=multi", "ul button"],
  ["/card?order=x", "form"],
  ["/bank?order=ok", "main [role=alert]"],
];

const overflow = (page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

for (const [name, width, height, beside] of devices)
  test(`${name}: what to do next is on the first screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const [path, action] of pages) {
      await page.goto(path);
      const target = page.locator(action).first();
      await expect(target).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      expect.soft(await overflow(page), `${path} overflow`).toBeLessThanOrEqual(0);
      expect.soft((await target.boundingBox()).y, `${path} starts at`).toBeLessThan(height * 0.8);
    }
    if (!beside) return;
    await page.goto("/bank?order=two");
    const qr = await page.getByRole("img", { name: /^Mã QR/ }).boundingBox();
    const details = await page.locator("dl").boundingBox();
    expect(qr.x + qr.width).toBeLessThan(details.x);
    expect(qr.width).toBeGreaterThanOrEqual(180); // still easy to scan
    if (height > 500) expect(qr.y + qr.height).toBeLessThan(height);
  });

for (const [width, height] of [[320, 568], [390, 844], [820, 1180]])
  test(`doubled text fits a ${width}px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const [path, action] of pages) {
      await page.goto(path);
      await expect(page.locator(action).first()).toBeVisible();
      await page.addStyleTag({ content: "html { font-size: 200% }" });
      expect.soft(await overflow(page), path).toBeLessThanOrEqual(0);
      const name = await page.locator(".header__name").boundingBox();
      const language = await page.locator("header button").boundingBox();
      expect.soft(name.x + name.width, `${path} logo and language`).toBeLessThan(language.x);
    }
  });
