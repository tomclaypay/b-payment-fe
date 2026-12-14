import Vue from "vue";
import messages from "~/constants/messages";

// The choice lives in a cookie so the server renders the right language too.
export default ({ req }, inject) => {
  const cookie = process.server ? req?.headers?.cookie : document.cookie;
  const saved = /(?:^|;\s*)epay_lang=(vi|en)\b/.exec(cookie || "");
  const i18n = Vue.observable({ locale: saved ? saved[1] : "vi" });

  inject("i18n", i18n);
  inject("t", (key, params = {}) =>
    messages[key][i18n.locale].replace(/\{(\w+)\}/g, (_, name) => params[name])
  );
};
