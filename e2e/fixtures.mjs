import { expect, test as base } from "@playwright/test";
import file from "../constants/messages.js";

export { expect };
// Playwright loads that .js file as CommonJS, which wraps the default export.
export const messages = file.default ?? file;

const QR =
  '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480"><path d="M0 0h480v480H0z"/></svg>';

export const test = base.extend({
  // Nothing leaves this machine: VietQR images are answered here, anything else
  // that is not local is blocked, the real API included.
  page: async ({ page }, use) => {
    await page.route(
      (url) => url.protocol.startsWith("http") && url.hostname !== "localhost",
      (route) =>
        new URL(route.request().url()).hostname === "img.vietqr.io"
          ? route.fulfill({ contentType: "image/svg+xml", body: QR })
          : route.abort()
    );
    await use(page);
  },
});

// Answers the API calls of `page` from `replies` in order, repeating the last one.
// A reply is an order, an HTTP status with no body, "offline", or a promise of these.
// Returns the list of requests, which grows as calls come in.
export async function replyWith(page, ...replies) {
  const calls = [];
  const headers = { "Access-Control-Allow-Origin": "*" };
  await page.route("http://localhost:4010/**", async (route) => {
    if (route.request().method() !== "POST") return route.fallback();
    const next = replies[Math.min(calls.length, replies.length - 1)];
    calls.push(route.request());
    const reply = await next;
    if (reply === "offline") return route.abort("internetdisconnected");
    if (typeof reply === "number")
      return route.fulfill({ status: reply, headers, body: "" });
    return route.fulfill({ json: reply, headers });
  });
  return calls;
}

export const english = (context, baseURL) =>
  context.addCookies([{ name: "epay_lang", value: "en", url: baseURL }]);

// One row of the transfer details, found by its label.
export const field = (page, label) =>
  page
    .locator("dl > div")
    .filter({ has: page.getByText(label, { exact: true }) })
    .locator("dd > span");

export const heading = (page, name) => page.getByRole("heading", { name, level: 1 });
export const button = (page, name) => page.getByRole("button", { name, exact: true });
