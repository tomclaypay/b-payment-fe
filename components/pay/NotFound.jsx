"use client";

import { useLocale } from "../Locale";
import Result from "./Result";
import Shell from "./Shell";

export default function NotFound() {
  const { t } = useLocale();

  return (
    <Shell>
      <Result title={t("notFoundTitle")} text={t("notFoundText")}>
        <button type="button" className="button" onClick={() => window.location.reload()}>
          {t("reload")}
        </button>
      </Result>
    </Shell>
  );
}
