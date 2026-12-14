"use client";

import { useEffect, useState } from "react";
import { useLocale } from "../Locale";
import { useToast } from "../Toast";

// `copy` is the raw text for the clipboard, e.g. 2500000 for a displayed 2.500.000.
// `digits` groups an account number by four, `mark` highlights the value.
export default function Field({ label, value, copy, hint, digits, mark }) {
  const { t } = useLocale();
  const notify = useToast();
  const [copied, setCopied] = useState(null); // the text last copied from here
  const done = copied !== null && copied.text === copy;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(copy);
      setCopied({ text: copy });
    } catch {
      notify(t("copyFailed"));
    }
  };

  return (
    <div className="border-b border-ink/10 py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="flex items-center justify-between gap-4">
        <span
          className={`min-w-0 select-all break-words font-semibold ${
            mark ? "rounded-sm bg-mark px-2 py-0.5 text-xl" : "text-lg"
          }`}
        >
          {digits
            ? String(value || "")
                .match(/.{1,4}/g)
                ?.map((group, i) => (
                  <span key={i} className="digit-group">
                    {group}
                  </span>
                ))
            : value}
        </span>
        {copy ? (
          <button
            type="button"
            className={`min-h-[44px] w-28 max-w-[35vw] shrink-0 rounded-lg text-sm font-semibold transition-colors ${
              done ? "bg-paid text-white" : "bg-mist hover:bg-flame"
            }`}
            aria-label={done ? undefined : `${t("copy")}: ${label}`}
            onClick={copyText}
          >
            {t(done ? "copied" : "copy")}
          </button>
        ) : null}
      </dd>
      {hint && <dd className="mt-1 text-sm text-muted">{hint}</dd>}
    </div>
  );
}
