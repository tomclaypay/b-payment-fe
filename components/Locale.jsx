"use client";

import { createContext, useContext, useState } from "react";
import messages from "../constants/messages";

const LocaleContext = createContext(null);

export const useLocale = () => useContext(LocaleContext);

// `initial` comes from the cookie on the server, so the first paint is already
// in the right language.
export default function Locale({ initial, children }) {
  const [locale, setLocale] = useState(initial);
  const t = (key, params = {}) =>
    messages[key][locale].replace(/\{(\w+)\}/g, (_, name) => params[name]);

  return <LocaleContext value={{ locale, setLocale, t }}>{children}</LocaleContext>;
}

export function LanguageButton() {
  const { locale, setLocale, t } = useLocale();
  const other = locale === "vi" ? "en" : "vi";

  const change = () => {
    setLocale(other);
    document.documentElement.lang = other;
    document.cookie = `epay_lang=${other}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <button
      type="button"
      lang={other}
      className="min-h-[44px] rounded-lg px-3 font-semibold underline decoration-2 underline-offset-4 hover:no-underline"
      onClick={change}
    >
      {t("otherLanguage")}
    </button>
  );
}
