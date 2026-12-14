export function formatPrice(value, locale) {
  return Math.round(value || 0).toLocaleString(locale === "en" ? "en-US" : "vi-VN");
}
