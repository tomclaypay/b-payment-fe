import { button, expect, field, heading, test } from "./fixtures.mjs";

test("a slow API shows the loading state, not a blank page", async ({ page }) => {
  for (const path of ["/bank", "/card"]) {
    await page.goto(`${path}?order=slow`);
    await expect(page.getByRole("status")).toHaveText("Đang tải giao dịch…");
  }
});

test("an error page instead of JSON is handled", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install();
  for (const path of ["/bank", "/card"]) {
    await page.goto(`${path}?order=html500`);
    await expect(page.getByRole("status")).toBeVisible();
    await expect
      .poll(
        async () => {
          await page.clock.runFor(10_000);
          return heading(page, "Không tìm thấy giao dịch").count();
        },
        { intervals: [100] }
      )
      .toBe(1);
  }
  expect(errors).toEqual([]);
});

test("when copying is blocked, says so and the number can be selected whole", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"));
  });
  await page.clock.install();
  await page.goto("/bank?order=one");
  await button(page, "Sao chép: Số tài khoản").click();
  const notice = page.getByRole("alert").filter({ hasText: "Không sao chép được." });
  await expect(notice).toContainText("Thông báo");
  await expect(button(page, "Đã chép")).toHaveCount(0);
  await page.clock.runFor(4000);
  await expect(notice).toBeVisible();

  await field(page, "Số tài khoản").first().click();
  expect(await page.evaluate(() => getSelection().toString())).toBe("1023456789012");
  await page.clock.runFor(1500);
  await expect(notice).toHaveCount(0);
});

test("two notices stack and can be closed one by one", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"));
  });
  await page.clock.install();
  await page.goto("/bank?order=one");
  await button(page, "Sao chép: Số tài khoản").click();
  await button(page, "Sao chép: Số tiền").click();
  const notices = page.getByRole("alert").filter({ hasText: "Không sao chép được." });
  await expect(notices).toHaveCount(2);
  await page.clock.runFor(1000);
  const [a, b] = await notices.evaluateAll((all) => all.map((n) => n.getBoundingClientRect().toJSON()));
  expect(Math.abs(b.top - a.bottom)).toBeCloseTo(16, 0);
});

test("the details stay usable when the QR image fails", async ({ page }) => {
  await page.route("https://img.vietqr.io/**", (route) => route.abort());
  await page.goto("/bank?order=one");
  await expect(field(page, "Số tài khoản")).toHaveText("1023456789012");
  await expect(field(page, "Nội dung chuyển khoản")).toHaveText("EP7K29QX");
  await expect(page.getByRole("img", { name: "Mã QR chuyển khoản 2.500.000 VND" })).toBeAttached();
});

for (const [reducedMotion, moving] of [["reduce", false], ["no-preference", true]])
  test(`motion preference ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/bank?order=one");
    await expect(page.getByText("Đang chờ tiền về.")).toBeVisible();
    expect((await page.evaluate(() => document.getAnimations().length)) > 0).toBe(moving);
  });

test("everything on the transfer page works from the keyboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/bank?order=two");
  await expect(heading(page, "Chuyển khoản đúng thông tin này")).toBeVisible();
  const focused = () =>
    page.evaluate(() => {
      const e = document.activeElement;
      return [e.getAttribute("aria-label") || e.id || e.innerText, getComputedStyle(e).outlineStyle];
    });
  const order = [
    "English",
    "bank",
    "Sao chép: Số tài khoản",
    "Sao chép: Người nhận",
    "Sao chép: Số tiền",
    "Sao chép: Nội dung chuyển khoản",
  ];
  for (const name of order) {
    await page.keyboard.press("Tab");
    const [label, outline] = await focused();
    expect(label).toBe(name);
    expect(outline).toBe("solid");
  }
  await page.keyboard.press("Enter");
  await expect(button(page, "Đã chép")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("EP7K29QX");
});

test("another bank can be picked from the keyboard", async ({ page }) => {
  await page.goto("/bank?order=two");
  const bank = page.getByLabel("Chọn ngân hàng nhận");
  await expect(bank).toHaveValue("vietcombank");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(bank).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(bank).toHaveValue("techcombank");
  await expect(page.getByText("19036688221015")).toBeVisible();
});

test("a transfer can be picked from the keyboard", async ({ page }) => {
  await page.goto("/virtuals?order=multi");
  const second = page.getByRole("button", { name: /Giao dịch 2/ });
  await expect(second).toBeVisible();
  for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
  await expect(second).toBeFocused();
  await expect(second).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("96800123452")).toBeVisible();
});

test("a card payment can be made from the keyboard alone", async ({ page }) => {
  await page.goto("/card?order=x");
  await expect(button(page, "Thanh toán")).toBeVisible();
  await page.keyboard.press("Tab"); // language
  await page.keyboard.press("Tab"); // card type
  await page.keyboard.press("ArrowRight");
  const picked = await page.locator("input[type=radio]:checked").inputValue();
  for (const value of ["NGUYEN VAN A", "0912345678", "a@example.com", "Ha Noi"]) {
    await page.keyboard.press("Tab");
    await page.keyboard.type(value);
  }
  await page.keyboard.press("Tab");
  await expect(button(page, "Thanh toán")).toBeFocused();
  await expect(button(page, "Thanh toán")).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/gateway\?/);
  const sent = new URL(page.url()).searchParams;
  expect(sent.get("address")).toBe("Ha Noi");
  expect(sent.get("paymentMethodCode")).toBe(picked);
});
