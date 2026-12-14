import { expect, field, heading, replyWith, test } from "./fixtures.mjs";
import { order } from "./mock-api.mjs";

const deposit = order("/virtuals", "multi");
const transfers = (page) =>
  page.getByRole("list", { name: "Các giao dịch của khoản nạp này" }).getByRole("button");
const qr = (page) => page.getByRole("img", { name: /^Mã QR/ });

test("lists every transfer with its amount and state", async ({ page }) => {
  await page.goto("/virtuals?order=multi");
  await expect(page.getByText("Tổng tiền nạp")).toBeVisible();
  await expect(page.getByText("2.500.000 VND")).toBeVisible();
  await expect(transfers(page)).toHaveText([
    /Giao dịch 1\s*1\.000\.000\s*Đã nhận/,
    /Giao dịch 2\s*1\.000\.000\s*Chờ chuyển/,
    /Giao dịch 3\s*500\.000\s*Chờ chuyển/,
  ]);
  await expect(field(page, "Nội dung chuyển khoản")).toHaveCount(0);
});

test("each transfer shows its own details and QR", async ({ page }) => {
  await page.goto("/virtuals?order=multi");
  for (const [n, amount] of [[2, "1.000.000"], [3, "500.000"]]) {
    await transfers(page).nth(n - 1).click();
    await expect(transfers(page).nth(n - 1)).toHaveAttribute("aria-pressed", "true");
    await expect(transfers(page).and(page.locator("[aria-pressed=true]"))).toHaveCount(1);
    await expect(heading(page, "Chuyển khoản đúng thông tin này")).toBeVisible();
    await expect(field(page, "Ngân hàng")).toHaveText("MSB");
    await expect(field(page, "Người nhận")).toHaveText(`EPAY NGUYEN VAN MAU ${n}`);
    await expect(field(page, "Số tài khoản")).toHaveText(`9680012345${n}`);
    await expect(field(page, "Số tiền")).toHaveText(`${amount} VND`);
    await expect(qr(page)).toHaveAttribute("alt", `Mã QR chuyển khoản ${amount} VND`);
    await expect(qr(page)).toHaveAttribute("src", deposit.vitualTx[n - 1].qrUrl);
  }
});

test("a received transfer has a message instead of a QR", async ({ page }) => {
  await page.goto("/virtuals?order=multi");
  await expect(heading(page, "Giao dịch 1 đã nhận tiền")).toBeVisible();
  await expect(page.getByText("Giao dịch 1 đã nhận tiền")).toHaveCount(2);
  await expect(qr(page)).toHaveCount(0);
});

test("an unknown state has no label and no QR", async ({ page }) => {
  await replyWith(page, {
    ...deposit,
    vitualTx: [{ ...deposit.vitualTx[1], status: "WAITING" }],
  });
  await page.goto("/virtuals?order=any");
  await expect(transfers(page)).toHaveText([/^\s*Giao dịch 1\s*1\.000\.000\s*$/]);
  await expect(field(page, "Số tài khoản")).toHaveText("96800123452");
  await expect(qr(page)).toHaveCount(0);
  await expect(page.getByText("Quét bằng ứng dụng ngân hàng")).toHaveCount(0);
});

test("no transfers shows no details and no error", async ({ page }) => {
  const calls = await replyWith(page, { ...deposit, vitualTx: [] });
  await page.goto("/virtuals?order=any");
  await expect.poll(() => calls.length).toBe(1);
  await expect(page.getByText("Đang tải giao dịch…")).toHaveCount(0);
  await expect(page.locator("dl")).toHaveCount(0);
  await expect(heading(page, "Không tìm thấy giao dịch")).toHaveCount(0);
});

test("updates keep the chosen transfer and show when it is received", async ({ page }) => {
  const received = {
    ...deposit,
    vitualTx: deposit.vitualTx.map((t, i) => (i < 2 ? { ...t, status: "SUCCEED" } : t)),
  };
  await replyWith(page, deposit, deposit, received);
  await page.clock.install();
  await page.goto("/virtuals?order=any");
  await transfers(page).nth(1).click();
  await page.clock.runFor(10_000);
  await expect(field(page, "Số tài khoản")).toHaveText("96800123452");
  await expect(qr(page)).toBeVisible();
  await page.clock.runFor(10_000);
  await expect(heading(page, "Giao dịch 2 đã nhận tiền")).toBeVisible();
  await expect(transfers(page).nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(qr(page)).toHaveCount(0);
});
