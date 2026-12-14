// `redirectURL` comes straight from the query string, so a crafted link could
// otherwise run script on the payment page. App deep links stay allowed.
export function safeRedirect(url) {
  try {
    const { protocol } = new URL(url, "https://relative.invalid");
    return /^(javascript|data|vbscript):$/.test(protocol) ? null : url || null;
  } catch (e) {
    return null;
  }
}
