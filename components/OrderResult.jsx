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

  useEffect(() => {
    if (!target) return;
    let left = 10;
    const timer = setInterval(() => {
      if (left > 0) return setSeconds(--left);
      clearInterval(timer);
      window.location.href = target;
    }, 1000);
    return () => clearInterval(timer);
  }, [target]);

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
