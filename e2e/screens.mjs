// Every screen a payer can see: [name, path, what must be on it, steps to get there].
// Text is found by message key so the same list works in both languages.
import { messages } from "./fixtures.mjs";

const press = (key) => (page, lang) =>
  page.getByRole("button", { name: messages[key][lang], exact: true }).click();

export const screens = [
  ["loading", "/bank?order=slow", "loading"],
  ["not-found", "/bank?order=missing", "notFoundTitle"],
  ["unknown-path", "/nothing", "notFoundTitle"],
  ["bank-one", "/?order=one", "transferTitle"],
  ["bank-choice", "/bank?order=big", "chooseBank"],
  ["virtual", "/virtual?order=big", "transferTitle"],
  ["split-received", "/virtuals?order=multi", "transfersInDeposit"],
  [
    "split-waiting",
    "/virtuals?order=multi",
    "transfersInDeposit",
    async (page) => {
      await page.getByRole("listitem").getByRole("button").nth(2).click();
      await page.mouse.move(0, 0);
    },
  ],
  ["paid", "/?order=ok", "succeedTitle"],
  ["paid-countdown", "/?order=ok&redirectURL=/done", "goBack"],
  ["cancelled", "/?order=cancel", "canceledTitle"],
  ["card-form", "/card?order=x", "cardTitle"],
  ["card-errors", "/card?order=x", "cardTitle", press("pay")],
  [
    "card-typing",
    "/card?order=x",
    "cardTitle",
    async (page, lang) => {
      for (const [key, value] of [["mobile", "123"], ["email", "x"], ["address", "12 Lê Lợi"]])
        await page.getByLabel(messages[key][lang], { exact: true }).fill(value);
    },
  ],
  ["card-paid", "/card?order=ok", "succeedTitle"],
  ["card-cancelled", "/card?order=cancel", "canceledTitle"],
  ["card-failed", "/card?order=error", "failedTitle"],
  ["card-not-found", "/card?order=missing", "notFoundTitle"],
];
