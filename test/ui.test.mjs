// Run with `npm test` (Node 22.7+, no extra packages).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import messages from "../constants/messages.js";
import { formatPrice } from "../utils/format.js";
import { safeRedirect } from "../utils/redirect.js";

const root = new URL("../", import.meta.url);
const placeholders = (text) => (text.match(/\{\w+\}/g) || []).sort();

test("every message has both languages with the same placeholders", () => {
  for (const [key, { vi, en }] of Object.entries(messages)) {
    assert.ok(vi && en, key);
    assert.deepEqual(placeholders(vi), placeholders(en), key);
  }
});

test("every $t() key used in the UI exists", () => {
  for (const dir of ["pages", "components", "layouts"]) {
    for (const file of readdirSync(new URL(dir, root), { recursive: true })) {
      if (!file.endsWith(".vue")) continue;
      const path = `${dir}/${file.replaceAll("\\", "/")}`;
      const source = readFileSync(new URL(path, root), "utf8");
      for (const [, key] of source.matchAll(/\$t\(\s*["'](\w+)["']/g))
        assert.ok(messages[key], `${path}: ${key}`);
    }
  }
});

test("prices follow the language", () => {
  assert.equal(formatPrice(2500000, "vi"), "2.500.000");
  assert.equal(formatPrice("2500000", "en"), "2,500,000");
  assert.equal(formatPrice(null, "vi"), "0");
});

test("redirects cannot run script", () => {
  for (const url of [
    "javascript:alert(1)",
    " JavaScript:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,x",
    undefined,
    "",
  ])
    assert.equal(safeRedirect(url), null, String(url));
  for (const url of ["https://shop.example/done?id=1", "/done", "shopapp://paid"])
    assert.equal(safeRedirect(url), url);
});
