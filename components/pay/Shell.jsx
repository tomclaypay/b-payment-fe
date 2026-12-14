"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "../../utils/format";
import { useLocale } from "../Locale";

// `summary` goes under the amount, `stand` is the QR panel. Without children the
// page is still loading.
export default function Shell({ amount, label, currency, summary, stand, children }) {
  const { locale, t } = useLocale();

  return (
    <main className="pay">
      <div className="pay__sum">
        {amount != null && (
          <>
            <p className="text-lg font-medium">{label}</p>
            <p className="pay__amount">
              {formatPrice(amount, locale)} {currency && <small>{currency}</small>}
            </p>
            {summary}
          </>
        )}
      </div>

      <div className="pay__main">
        <div className="mx-auto w-full max-w-[560px] lg:mx-0">
          {children ?? <Loading />}
        </div>
      </div>

      {stand && <div className="pay__stand">{stand}</div>}
    </main>
  );
}

function Loading() {
  const { t } = useLocale();
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="text-lg text-muted">
      <p>{t("loading")}</p>
      {slow && <p className="mt-2">{t("loadingSlow")}</p>}
    </div>
  );
}
