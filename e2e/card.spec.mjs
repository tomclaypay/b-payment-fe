import { button, expect, heading, replyWith, test } from "./fixtures.mjs";
import { order } from "./mock-api.mjs";

const GATEWAY = "http://localhost:4010/gateway";
const details = {
  fullname: "NGUYỄN VĂN ĐỊNH",
  mobile: "+84 912 345 678",
  email: "dinh.nguyen@example.com",
  address: "12 Lê Lợi, Quận 1",
};
const labels = {
  fullname: "Tên đầy đủ trên thẻ",
  mobile: "Số điện thoại",
  email: "Email",
  address: "Địa chỉ",
};
const required = {
  fullname: "Nhập tên đầy đủ trên thẻ.",
  mobile: "Nhập số điện thoại.",
  email: "Nhập email.",
  address: "Nhập địa chỉ.",
};
const invalidMobile = "Số điện thoại chưa đúng. Ví dụ: 0912345678.";
const invalidEmail = "Email chưa đúng. Ví dụ: ten@example.com.";

const input = (page, name) => page.getByRole("textbox", { name: labels[name] });
const error = (page, text) => page.getByText(text, { exact: true });
const pay = (page) => button(page, "Thanh toán");

async function open(page, scenario = "a+b/c=") {
  await page.goto(`/card?order=${encodeURIComponent(scenario)}`);
  await expect(pay(page)).toBeVisible();
}
async function fill(page, values = details) {
  for (const [name, value] of Object.entries(values)) await input(page, name).fill(value);
}
function submissions(page) {
  const sent = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/create-order")) sent.push(r);
  });
  return sent;
}

test("an empty form shows one error per field and sends nothing", async ({ page }) => {
  const sent = submissions(page);
  await open(page);
  for (const text of Object.values(required)) await expect(error(page, text)).toHaveCount(0);
  await pay(page).click();
  for (const text of Object.values(required)) await expect(error(page, text)).toBeVisible();
  expect(sent).toHaveLength(0);
});

test("empty and malformed values have different errors", async ({ page }) => {
  await open(page);
  for (const [name, bad, message] of [
    ["mobile", "12345", invalidMobile],
    ["email", "ten@example", invalidEmail],
  ]) {
    await input(page, name).fill(bad);
    await expect(error(page, message)).toHaveCount(0);
    await input(page, name).blur();
    await expect(error(page, message)).toBeVisible();
    await input(page, name).fill("");
    await input(page, name).blur();
    await expect(error(page, message)).toHaveCount(0);
    await expect(error(page, required[name])).toBeVisible();
  }
});

test("phone and email errors stay while typing, name and address errors do not", async ({ page }) => {
  await open(page);
  await pay(page).click();
  for (const name of Object.keys(details)) await expect(error(page, required[name])).toBeVisible();
  await fill(page, { address: details.address, fullname: details.fullname });
  await expect(error(page, required.fullname)).toHaveCount(0);
  await expect(error(page, required.address)).toHaveCount(0);
  await input(page, "mobile").fill(details.mobile);
  await expect(error(page, required.mobile)).toBeVisible();
  await input(page, "mobile").blur();
  await expect(error(page, required.mobile)).toHaveCount(0);
  await input(page, "email").fill(details.email);
  await expect(error(page, required.email)).toBeVisible();
  await input(page, "email").blur();
  await expect(error(page, required.email)).toHaveCount(0);
});

test("clearing a name or address shows its error while typing", async ({ page }) => {
  await open(page);
  for (const name of ["fullname", "address"]) {
    await input(page, name).fill("x");
    await input(page, name).fill("");
    await expect(error(page, required[name])).toBeVisible();
  }
});

test("leaving an empty field shows its error", async ({ page }) => {
  await open(page);
  for (const name of Object.keys(details)) {
    await input(page, name).focus();
    await input(page, name).blur();
    await expect(error(page, required[name])).toBeVisible();
  }
});

for (const [card, values] of [
  [null, details],
  ["Visa", { ...details, fullname: " ", address: "  ", mobile: "0912345678901234567" }],
  ["JCB", { ...details, address: "Số 1 đường Đặng Thùy Trâm ".repeat(20) }],
])
  test(`sends what was typed, encrypted, with card ${card}`, async ({ page }) => {
    const logs = [];
    page.on("console", (m) => logs.push(m.text()));
    const sent = submissions(page);
    await open(page);
    if (card) await page.getByAltText(card, { exact: true }).click();
    await fill(page, values);
    const before = await page.evaluate(() =>
      JSON.stringify([location.href, { ...localStorage }, { ...sessionStorage }, document.cookie])
    );
    await pay(page).click();
    await page.waitForURL(`${GATEWAY}?**`);

    // The mock API decrypted these with the private key and echoes them back.
    expect([...new URL(page.url()).searchParams]).toEqual([
      ...Object.entries(values),
      ["paymentMethodCode", { Visa: "VISACARD", JCB: "JCBCARD" }[card] || "ATM"],
      ["hashId", "a+b/c="],
    ]);
    expect(sent).toHaveLength(1);
    const body = sent[0].postData();
    expect(Object.keys(JSON.parse(body))).toEqual(["data"]);
    for (const secret of [values.mobile, values.email])
      for (const place of [before, body, logs.join()]) expect(place).not.toContain(secret);
  });

test("a second click does not create a second payment", async ({ page }) => {
  const reply = Promise.withResolvers();
  const calls = await replyWith(page, order("/card", "x"), reply.promise);
  await open(page);
  await fill(page);
  await pay(page).dblclick();
  await expect(pay(page)).toBeDisabled();
  await input(page, "address").press("Enter");
  await page.waitForTimeout(300);
  expect(calls).toHaveLength(2);
  reply.resolve({ checkoutUrl: GATEWAY });
  await page.waitForURL(GATEWAY);
  expect(calls).toHaveLength(2);
});

test("a refused payment shows the reason and can be sent again", async ({ page }) => {
  const sent = submissions(page);
  await page.clock.install();
  await open(page, "reject");
  await fill(page);
  for (let i = 1; i <= 2; i++) {
    await pay(page).click();
    const notice = page.getByRole("alert").filter({ hasText: "Card gateway unavailable" });
    await expect(notice).toContainText("Thông báo");
    for (const [name, value] of Object.entries(details))
      await expect(input(page, name)).toHaveValue(value);
    await expect(pay(page)).toBeEnabled();
    await page.clock.runFor(4000);
    await expect(notice).toHaveCount(0);
    expect(sent).toHaveLength(i);
  }
});

for (const reply of [500, "offline", {}])
  test(`${JSON.stringify(reply)} without a message only unlocks the button`, async ({ page }) => {
    const calls = await replyWith(page, order("/card", "x"), reply);
    await open(page);
    await fill(page);
    await pay(page).click();
    await expect.poll(() => calls.length).toBe(2);
    await expect(pay(page)).toBeEnabled();
    await expect(page.getByText("Thông báo")).toHaveCount(0);
    await expect(input(page, "email")).toHaveValue(details.email);
  });

test("an order with a card session goes straight to the gateway", async ({ page }) => {
  await page.goto("/card?order=checkout");
  await page.waitForURL(GATEWAY);
});

test("the card type saved on the order is selected", async ({ page }) => {
  await open(page, "saved-card");
  await expect(page.getByRole("radio")).toHaveCount(4);
  await expect(page.getByRole("radio", { name: "Mastercard" })).toBeChecked();
});

test("card types default to Napas and follow the arrow keys", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("radio", { name: "Napas" })).toBeChecked();
  await page.getByRole("radio", { name: "Napas" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Mastercard" })).toBeChecked();
});

for (const [scenario, title, text] of [
  ["ok", "Giao dịch thành công", "Vui lòng kiểm tra tài khoản của bạn."],
  ["cancel", "Giao dịch bị huỷ", "Để biết thêm chi tiết, vui lòng liên hệ trung tâm hỗ trợ."],
  ["error", "Giao dịch không thành công", "Card declined by issuer (05)"],
])
  test(`result ${scenario} shows the outcome, amount and reference`, async ({ page }) => {
    await page.goto(`/card?order=${scenario}&redirectURL=/done`);
    await expect(heading(page, title)).toBeVisible();
    await expect(page.getByText(text)).toBeVisible();
    await expect(page.locator(".pay__amount")).toHaveText("2.500.000");
    await expect(page.getByText("TX-20931")).toBeVisible();
    await expect(page.getByText("EP7K29QX")).toBeVisible();
    await expect(button(page, "Tải lại trang")).toHaveCount(scenario === "error" ? 1 : 0);
    await expect(page.getByRole("link", { name: "Quay lại trang trước" })).toHaveCount(0);
    await expect(pay(page)).toHaveCount(0);
  });

test("an unknown status shows only the amount and reference", async ({ page }) => {
  await replyWith(page, { ...order("/card", "x"), status: "PROCESSING" });
  await page.goto("/card?order=x");
  await expect(page.getByText("TX-20931")).toBeVisible();
  await expect(page.getByRole("heading")).toHaveCount(0);
  await expect(pay(page)).toHaveCount(0);
});

test("the card order is loaded once", async ({ page }) => {
  const calls = await replyWith(page, order("/card", "x"));
  await page.clock.install();
  await open(page);
  await page.clock.runFor(60_000);
  expect(calls).toHaveLength(1);
});

test("a first load that is lost is tried again", async ({ page }) => {
  await page.clock.install();
  const calls = await replyWith(page, 502, "offline", order("/card", "x"));
  await page.goto("/card?order=any");
  for (let i = 1; i <= 2; i++) {
    await expect.poll(() => calls.length).toBe(i);
    await expect(page.getByRole("status")).toBeVisible();
    await page.clock.runFor(5000);
  }
  await expect(pay(page)).toBeVisible();
});

test("an unknown order shows the API message and the not-found screen", async ({ page }) => {
  await page.goto("/card?order=missing");
  await expect(heading(page, "Không tìm thấy giao dịch")).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Order not found" })).toBeVisible();
});

test("the clear button empties a field", async ({ page }) => {
  await open(page);
  const address = input(page, "address");
  await page.evaluate(() => document.fonts.ready); // late fonts move the field
  await address.fill("x");
  const { width, height } = await address.boundingBox();
  // The button sits on top of the input's right edge.
  await address.click({ position: { x: width - 15, y: height / 2 }, force: true });
  await expect(address).toHaveValue("");
  await expect(address).toBeFocused();
});

// Only the Next.js version loads the encryption code after the form.
test("payment still works after the encryption code failed to load once @next", async ({ page }) => {
  let blocked = 0;
  await page.route("**/*.js", async (route) => {
    const response = await route.fetch();
    if (blocked === 0 && (await response.text()).includes("oaep")) {
      blocked++;
      return route.abort();
    }
    return route.fulfill({ response });
  });
  await open(page);
  await expect.poll(() => blocked).toBe(1);
  await fill(page, details);
  await pay(page).click();
  await page.waitForURL(`${GATEWAY}?**`);
});
