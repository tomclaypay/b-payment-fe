import { button, english, expect, heading, messages, test } from "./fixtures.mjs";
import { screens } from "./screens.mjs";

const html = async (request, path, cookie) =>
  (await request.get(path, { headers: cookie ? { cookie } : {} })).text();

for (const [name, cookie, lang] of [
  ["no cookie", "", "vi"],
  ["a saved choice", "a=1; epay_lang=en", "en"],
  ["an invalid choice", "epay_lang=fr", "vi"],
])
  for (const path of ["/bank?order=one", "/card?order=x", "/nothing"])
    test(`${path} with ${name} is ${lang} before any script runs`, async ({ request }) => {
      const page = await html(request, path, cookie);
      const other = lang === "vi" ? "en" : "vi";
      const key = path === "/nothing" ? "notFoundTitle" : "loading";
      expect(page).toMatch(new RegExp(`<html[^>]* lang="${lang}"`));
      expect(page).toContain(messages[key][lang]);
      expect(page).not.toContain(messages[key][other]);
      expect(page).toContain(messages.otherLanguage[lang]);
    });

test("the choice applies at once and is kept for the next order", async ({ page, context }) => {
  await page.goto("/bank?order=two");
  await page.getByLabel("Chọn ngân hàng nhận").selectOption("techcombank");
  await expect(page.locator(".pay__amount")).toHaveText("2.500.000 VND");
  expect(await context.cookies("http://localhost")).toEqual([]);

  await expect(button(page, "English")).toHaveAttribute("lang", "en");
  await button(page, "English").click();
  await expect(heading(page, "Transfer with these exact details")).toBeVisible();
  await expect(page.locator(".pay__amount")).toHaveText("2,500,000 VND");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByLabel("Choose a receiving bank")).toHaveValue("techcombank");
  await expect(button(page, "Tiếng Việt")).toHaveAttribute("lang", "vi");

  const [cookie] = await context.cookies("http://localhost");
  expect(cookie).toMatchObject({ name: "epay_lang", value: "en", path: "/", sameSite: "Lax" });
  expect(cookie.expires - Date.now() / 1000).toBeGreaterThan(364 * 24 * 3600);

  await page.goto("/virtual?order=other");
  await expect(heading(page, "Transfer with these exact details")).toBeVisible();
  await button(page, "Tiếng Việt").click();
  await page.reload();
  await expect(heading(page, "Chuyển khoản đúng thông tin này")).toBeVisible();
});

test("errors on screen change language, typed text and clean fields stay", async ({ page }) => {
  await page.goto("/card?order=x");
  await page.getByLabel("Tên đầy đủ trên thẻ").fill("NGUYEN VAN A");
  await page.getByLabel("Số điện thoại").fill("123");
  await page.getByLabel("Số điện thoại").blur();
  await expect(page.getByText(messages.mobileInvalid.vi)).toBeVisible();

  await button(page, "English").click();
  await expect(page.getByText(messages.mobileInvalid.en)).toBeVisible();
  await expect(page.getByText(messages.mobileInvalid.vi)).toHaveCount(0);
  await expect(page.getByLabel("Full name on card")).toHaveValue("NGUYEN VAN A");
  await expect(page.getByLabel("Phone number")).toHaveValue("123");
  for (const key of ["fullnameRequired", "emailRequired", "addressRequired"])
    await expect(page.getByText(messages[key].en)).toHaveCount(0);
});

// Every piece of text on the page, including what only screen readers get.
const texts = (page) =>
  page.evaluate(() => {
    const found = [document.title];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ALL);
    for (let node; (node = walker.nextNode()); ) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.parentElement.closest("script, style, noscript")) found.push(node.data);
      } else if (node.nodeType === Node.ELEMENT_NODE)
        for (const name of ["alt", "aria-label", "title", "placeholder"])
          if (node.hasAttribute(name)) found.push(node.getAttribute(name));
    }
    return found.map((text) => text.replace(/\s+/g, " ").trim()).filter(Boolean);
  });

const pattern = (text) =>
  new RegExp(
    `^${text
      .split(/\{\w+\}/)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join(".+")}$`
  );

for (const lang of ["vi", "en"])
  for (const [name, path, key, act] of screens)
    test(`${name} has no ${lang === "vi" ? "English" : "Vietnamese"} left in ${lang}`, async ({ page, context, baseURL }) => {
      if (lang === "en") await english(context, baseURL);
      await page.goto(path);
      await expect(page.getByText(messages[key][lang], { exact: true }).first()).toBeVisible();
      await act?.(page, lang);
      const other = lang === "vi" ? "en" : "vi";
      const foreign = Object.entries(messages)
        .filter(([id, text]) => id !== "otherLanguage" && text.vi !== text.en)
        .map(([, text]) => pattern(text[other]));
      const all = await texts(page);
      expect(all.length).toBeGreaterThan(3);
      expect(all.filter((text) => foreign.some((p) => p.test(text)))).toEqual([]);
    });
