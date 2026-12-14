// Links already published by shops, see specs/001-nextjs-migration/contracts/urls.md
import { expect, heading, test } from "./fixtures.mjs";

const SHOP = "http://localhost:4010/shop";
const transfer = "Chuyển khoản đúng thông tin này";
const screens = [
  ["/", "/orders/load-info", transfer, ""],
  ["/bank", "/bank/deposits/load-order-info", transfer, ""],
  ["/virtual", "/virtual/deposits/load-order-info", transfer, ""],
  ["/virtuals", "/virtual/deposits/load-order-info", "Giao dịch 1 đã nhận tiền", "@virtuals"],
  ["/card", "/card/deposits/load-order-info", "Thanh toán bằng thẻ quốc tế", "@card"],
];

for (const [path, api, title, tag] of screens) {
  const variants = path === "/" ? ["/"] : [path, path.toUpperCase(), `${path}/`];
  for (const link of variants)
    test(`${link} opens its screen and asks for the right order ${tag}`, async ({ page }) => {
      const asked = page.waitForRequest((r) => r.method() === "POST");
      await page.goto(`${link}?order=multi&redirectURL=/done`);
      const request = await asked;
      expect(request.url()).toBe(`http://localhost:4010${api}`);
      expect(request.postDataJSON()).toEqual({ data: "multi" });
      await expect(heading(page, title)).toBeVisible();
      expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
        order: "multi",
        redirectURL: "/done",
      });
    });
}

for (const [query, data] of [
  ["?order=a%2Bb%2Fc%3D", "a%2Bb%2Fc%3D"],
  ["?order=a+b/c=", "a%20b%2Fc%3D"],
  ["", "undefined"],
])
  test(`order code in "${query}" reaches the API as "${data}"`, async ({ page }) => {
    const asked = page.waitForRequest((r) => r.method() === "POST");
    await page.goto(`/bank${query}`);
    const request = await asked;
    expect(request.postDataJSON()).toEqual({ data });
    const headers = await request.allHeaders();
    expect(headers["content-type"]).toBe("application/json");
    expect(headers.accept).toBe("application/json, text/plain, */*");
  });

test("unknown paths are 404 with the not-found screen", async ({ page }) => {
  const response = await page.goto("/nothing/here?order=one");
  expect(response.status()).toBe(404);
  await expect(heading(page, "Không tìm thấy giao dịch")).toBeVisible();
});

for (const [path, tag] of [["/bank", ""], ["/virtual", ""], ["/virtuals", "@virtuals"]])
  for (const scenario of ["return-ok", "return-cancel"])
    test(`${path} follows returnUrl on ${scenario} ${tag}`, async ({ page }) => {
      await page.goto(`${path}?order=${scenario}`);
      await page.waitForURL(SHOP);
    });

test("/ does not follow returnUrl", async ({ page }) => {
  await page.goto("/?order=return-ok");
  await expect(heading(page, "Giao dịch thành công")).toBeVisible();
  await page.waitForTimeout(500);
  expect(page.url()).toContain("/?order=return-ok");
});

const back = (page) => page.getByRole("link", { name: "Quay lại trang trước" });

test("redirectURL counts down from 10 to 0, then leaves exactly once", async ({ page }) => {
  // 204 keeps the result page open, so a second redirect would be seen.
  const visits = [];
  await page.route(`${SHOP}**`, (route) => {
    visits.push(route.request().url());
    return route.fulfill({ status: 204 });
  });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto(`/?order=cancel&redirectURL=${encodeURIComponent(`${SHOP}?id=1`)}`);
  await expect(back(page)).toHaveAttribute("href", `${SHOP}?id=1`);
  for (let n = 10; n >= 0; n--) {
    await expect(page.getByText(`Tự động chuyển sau ${n}s`)).toBeVisible();
    expect(visits).toHaveLength(0);
    await page.clock.runFor(1000);
  }
  await expect.poll(() => visits).toEqual([`${SHOP}?id=1`]);
  await page.clock.runFor(60_000);
  expect(visits).toHaveLength(1);
});

for (const url of ["shopapp://paid", "/done"])
  test(`redirectURL accepts ${url}`, async ({ page }) => {
    await page.goto(`/virtual?order=ok&redirectURL=${encodeURIComponent(url)}`);
    await expect(back(page)).toHaveAttribute("href", url);
  });

for (const url of ["javascript:window.hacked=1", " JavaScript:window.hacked=1", "java\nscript:window.hacked=1", "data:text/html,x", ""])
  test(`redirectURL ignores ${JSON.stringify(url)}`, async ({ page }) => {
    await page.clock.install();
    await page.goto(`/?order=ok&redirectURL=${encodeURIComponent(url)}`);
    await expect(heading(page, "Giao dịch thành công")).toBeVisible();
    await page.clock.runFor(15_000);
    await expect(back(page)).toHaveCount(0);
    await expect(page.getByText(/Tự động chuyển/)).toHaveCount(0);
    expect(await page.evaluate(() => window.hacked)).toBeUndefined();
    expect(page.url()).toContain("/?order=ok");
  });
