import { button, expect, field, heading, replyWith, test } from "./fixtures.mjs";
import { order } from "./mock-api.mjs";

const pending = order("/bank", "two");
const paid = { ...pending, status: "SUCCEED" };
const canceled = { ...pending, status: "CANCELED" };

const ready = (page) => heading(page, "Chuyển khoản đúng thông tin này");
const success = (page) => heading(page, "Giao dịch thành công");
const notFound = (page) => heading(page, "Không tìm thấy giao dịch");
const qr = (page) => page.getByRole("img", { name: "Mã QR chuyển khoản 2.500.000 VND" });

async function open(page, ...replies) {
  const calls = await replyWith(page, ...replies);
  await page.clock.install();
  await page.goto("/bank?order=any");
  return calls;
}

for (const [path, bank, name, account] of [
  ["/", "Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank)", "CONG TY TNHH MAU THU", "1023456789012"],
  ["/bank", "Ngân hàng TMCP Ngoại thương Việt Nam (Vietcombank)", "CONG TY TNHH MAU THU", "1023456789012"],
  ["/virtual", "MSB", "EPAY NGUYEN VAN MAU 1", "96800123451"],
])
  test(`${path} shows everything needed to transfer`, async ({ page }) => {
    await page.goto(`${path}?order=one`);
    await expect(ready(page)).toBeVisible();
    await expect(page.getByText("Số tiền cần chuyển")).toBeVisible();
    await expect(field(page, "Ngân hàng")).toHaveText(bank);
    await expect(field(page, "Người nhận")).toHaveText(name);
    await expect(field(page, "Số tài khoản")).toHaveText(account);
    await expect(field(page, "Số tiền")).toHaveText("2.500.000 VND");
    await expect(field(page, "Nội dung chuyển khoản")).toHaveText("EP7K29QX");
    await expect(qr(page)).toBeVisible();
    await expect(page.getByLabel("Chọn ngân hàng nhận")).toHaveCount(0);
  });

test("copies raw values and says so for two seconds", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, pending);
  for (const [label, raw] of [
    ["Số tài khoản", "1023456789012"],
    ["Người nhận", "CONG TY TNHH MAU THU"],
    ["Số tiền", "2500000"],
    ["Nội dung chuyển khoản", "EP7K29QX"],
  ]) {
    await button(page, `Sao chép: ${label}`).click();
    await expect(button(page, "Đã chép")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(raw);
    await page.clock.runFor(2000);
    await expect(button(page, `Sao chép: ${label}`)).toBeVisible();
  }
});

test("another bank changes the bank, name, account and QR together", async ({ page }) => {
  await open(page, pending);
  const url = (bank, account) =>
    `https://img.vietqr.io/image/${bank}-${account}-compact2.jpg?addInfo=EP7K29QX&amount=2500000`;
  await expect(qr(page)).toHaveAttribute("src", url("Vietcombank", "1023456789012"));

  await page.getByLabel("Chọn ngân hàng nhận").selectOption("techcombank");
  await expect(field(page, "Ngân hàng")).toHaveText("Ngân hàng TMCP Kỹ thương Việt Nam (Techcombank)");
  await expect(field(page, "Người nhận")).toHaveText("CONG TY TNHH THU HAI");
  await expect(field(page, "Số tài khoản")).toHaveText("19036688221015");
  await expect(qr(page)).toHaveAttribute("src", url("Techcombank", "19036688221015"));
});

test("QR text is inserted exactly as the API sends it", async ({ page }) => {
  await open(page, { ...pending, code: "EP 7&Đ", amount: "2500000" });
  await expect(qr(page)).toHaveAttribute(
    "src",
    "https://img.vietqr.io/image/Vietcombank-1023456789012-compact2.jpg?addInfo=EP 7&Đ&amount=2500000"
  );
});

test("falls back to the short bank name", async ({ page }) => {
  await open(page, { ...pending, banks: [{ ...pending.banks[0], bankFullname: null }] });
  await expect(field(page, "Ngân hàng")).toHaveText("vietcombank");
});

test("no receiving bank shows no transfer details", async ({ page }) => {
  const calls = await open(page, { ...pending, banks: [] });
  await expect.poll(() => calls.length).toBe(1);
  await expect(page.getByText("Đang tải giao dịch…")).toHaveCount(0);
  await expect(page.locator("dl")).toHaveCount(0);
  await expect(notFound(page)).toHaveCount(0);
});

for (const [last, title, text] of [
  [paid, "Giao dịch thành công", "Vui lòng kiểm tra tài khoản của bạn."],
  [canceled, "Giao dịch bị huỷ", "Giao dịch bị huỷ do đã quá thời gian giao dịch."],
])
  test(`turns into "${title}" within 10 seconds, then stops asking`, async ({ page }) => {
    const calls = await open(page, pending, last);
    await expect(ready(page)).toBeVisible();
    await page.clock.runFor(10_000);
    await expect(heading(page, title)).toBeVisible();
    await expect(page.getByText(text)).toBeVisible();
    await page.clock.runFor(60_000);
    expect(calls).toHaveLength(2);
  });

test("an order already paid goes straight to the result", async ({ page }) => {
  const calls = await open(page, paid);
  await expect(success(page)).toBeVisible();
  await page.clock.runFor(30_000);
  expect(calls).toHaveLength(1);
});

test("updates keep the chosen bank and the accounts first shown", async ({ page }) => {
  const changed = { ...pending, code: "NEWCODE", banks: [...pending.banks].reverse() };
  const calls = await open(page, pending, changed);
  await page.getByLabel("Chọn ngân hàng nhận").selectOption("techcombank");
  await page.clock.runFor(10_000);
  await expect(field(page, "Nội dung chuyển khoản")).toHaveText("NEWCODE");
  await expect(page.getByLabel("Chọn ngân hàng nhận")).toHaveValue("techcombank");
  await expect(page.getByRole("option")).toHaveText(["vietcombank", "techcombank"]);
  await expect(field(page, "Số tài khoản")).toHaveText("19036688221015");
  expect(calls).toHaveLength(2);
});

test("an empty reply changes nothing", async ({ page }) => {
  const calls = await open(page, 200, pending, 200, paid);
  await expect.poll(() => calls.length).toBe(1);
  await expect(page.getByText("Đang tải giao dịch…")).toBeVisible();
  await page.clock.runFor(10_000);
  await expect(ready(page)).toBeVisible();
  await page.clock.runFor(10_000);
  await expect.poll(() => calls.length).toBe(3);
  await expect(ready(page)).toBeVisible();
  await page.clock.runFor(10_000);
  await expect(success(page)).toBeVisible();
});

for (const reply of [400, 404])
  test(`first load refused with ${reply} says the order was not found`, async ({ page }) => {
    const calls = await open(page, reply);
    await expect(notFound(page)).toBeVisible();
    await expect(button(page, "Tải lại trang")).toBeVisible();
    await page.clock.runFor(30_000);
    expect(calls).toHaveLength(1);
  });

// The API sleeps when nobody uses it, and phones lose their network for a moment.
for (const reply of [502, "offline"])
  test(`first load lost to ${reply} keeps trying and then shows the order`, async ({ page }) => {
    const calls = await open(page, reply, reply, pending);
    for (let i = 1; i <= 2; i++) {
      await expect.poll(() => calls.length).toBe(i);
      await expect(page.getByRole("status")).toContainText("Đang tải giao dịch…");
      await expect(notFound(page)).toHaveCount(0);
      await page.clock.runFor(10_000);
    }
    await expect(ready(page)).toBeVisible();
  });

test("an API that stays down is reported after a minute and a half", async ({ page }) => {
  const calls = await open(page, 502);
  for (let i = 1; i <= 9; i++) {
    await expect.poll(() => calls.length).toBe(i);
    await expect(notFound(page)).toHaveCount(0);
    await page.clock.runFor(10_000);
  }
  await expect(notFound(page)).toBeVisible();
});

test("a slow first load says so", async ({ page }) => {
  const calls = await open(page, new Promise(() => {}));
  const slow = page.getByText("Hệ thống đang phản hồi chậm.");
  await expect.poll(() => calls.length).toBe(1);
  await expect(page.getByText("Đang tải giao dịch…")).toBeVisible();
  await expect(slow).toHaveCount(0);
  await page.clock.runFor(8000);
  await expect(slow).toBeVisible();
});

test("reload button loads the order again", async ({ page }) => {
  await open(page, 404, pending);
  await button(page, "Tải lại trang").click();
  await expect(ready(page)).toBeVisible();
});

test("failed updates keep the details on screen @fr009", async ({ page }) => {
  const calls = await open(page, pending, 500, 404, 500, paid);
  await page.getByLabel("Chọn ngân hàng nhận").selectOption("techcombank");
  for (let failed = 1; failed <= 3; failed++) {
    await page.clock.runFor(10_000);
    await expect.poll(() => calls.length).toBe(1 + failed);
    await expect(field(page, "Số tài khoản")).toHaveText("19036688221015");
    await expect(qr(page)).toBeVisible();
  }
  await page.clock.runFor(10_000);
  await expect(success(page)).toBeVisible();
});

test("a minute offline, then the result within 10 seconds @fr009", async ({ page }) => {
  const offline = Array(6).fill("offline");
  const calls = await open(page, pending, ...offline, paid);
  await expect(ready(page)).toBeVisible();
  for (let i = 2; i <= 7; i++) {
    await page.clock.runFor(10_000);
    await expect.poll(() => calls.length).toBe(i);
    await expect(field(page, "Nội dung chuyển khoản")).toHaveText("EP7K29QX");
  }
  await page.clock.runFor(10_000);
  await expect(success(page)).toBeVisible();
});

for (const [name, reply] of [
  ["pending reply", pending],
  ["error", 500],
])
  test(`a late ${name} cannot undo a paid order @fr025`, async ({ page }) => {
    const late = Promise.withResolvers();
    const calls = await open(page, pending, late.promise, paid);
    await expect(ready(page)).toBeVisible();
    await page.clock.runFor(10_000);
    await expect.poll(() => calls.length).toBe(2);
    await page.clock.runFor(10_000);
    await expect(success(page)).toBeVisible();

    const answered = page.waitForEvent("requestfinished", (r) => r === calls[1]);
    late.resolve(reply);
    await answered;
    await page.clock.runFor(1000);
    await expect(success(page)).toBeVisible();
  });
