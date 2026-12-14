// Next.js runs this file before React starts.
// Safari 14.0 and older put a U+FEFF of their own in front of the text when
// `ignoreBOM` is set. React sets it, then fails to parse the page data.
const decoded = new TextDecoder("utf-8", { ignoreBOM: true }).decode(new Uint8Array([97]));

if (decoded !== "a") {
  const Native = window.TextDecoder;
  window.TextDecoder = function (label, options) {
    return new Native(label, { ...options, ignoreBOM: false });
  };
}
