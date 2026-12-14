"use client";

import { useEffect, useState } from "react";
import { safeRedirect } from "../utils/redirect";
import { useLocale } from "./Locale";
import Result from "./pay/Result";
import Shell from "./pay/Shell";

export default function OrderResult({ order, redirectURL }) {
  const { t } = useLocale();
  const target = safeRedirect(redirectURL);
  const [seconds, setSeconds] = useState(10);
  const paid = order.status === "SUCCEED";

  // Nothing re-runs this after the redirect at 0, so it happens once.
  useEffect(() => {
    if (!target) return;
    const timer = setTimeout(() => {
      if (seconds > 0) setSeconds(seconds - 1);
      else window.location.href = target;
    }, 1000);
    return () => clearTimeout(timer);
  }, [seconds, target]);

  return (
    <Shell amount={order.amount} label={t("amount")} currency="VND">
      <Result
        ok={paid}
        title={t(paid ? "succeedTitle" : "canceledTitle")}
        text={t(paid ? "succeedText" : "expiredText")}
      >
        {target && (
          <>
            <a href={target} className="button">
              {t("goBack")}
            </a>
            <p className="mt-3 text-sm text-muted">{t("redirectIn", { n: seconds })}</p>
          </>
        )}
      </Result>
    </Shell>
  );
}
