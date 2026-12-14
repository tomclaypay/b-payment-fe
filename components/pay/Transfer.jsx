"use client";

import { formatPrice } from "../../utils/format";
import { useLocale } from "../Locale";
import Field from "./Field";
import Shell from "./Shell";

// `before` goes above the title, `picker` between the title and the details.
// `stand` replaces the QR image.
export default function Transfer({
  total,
  totalLabel,
  title,
  bank,
  accountName,
  accountNumber,
  amount,
  code,
  qr,
  before,
  picker,
  stand,
}) {
  const { locale, t } = useLocale();
  const price = formatPrice(amount, locale);

  return (
    <Shell
      amount={total}
      label={totalLabel || t("amountDue")}
      currency="VND"
      summary={
        <p className="flex items-center gap-3">
          <span className="waiting-dot" aria-hidden="true" />
          {t("waiting")}
        </p>
      }
      stand={
        (qr || stand) && (
          <div className="mx-auto w-[300px] max-w-full rounded-2xl bg-white p-4 text-center lg:mx-0">
            {stand || (
              <>
                <img src={qr} alt={t("qrAlt", { amount: price })} className="w-full" />
                <p className="mt-3 text-sm font-semibold">{t("scan")}</p>
              </>
            )}
          </div>
        )
      }
    >
      {before}

      <h1 className="text-2xl font-bold lg:text-3xl">{title || t("transferTitle")}</h1>

      {picker}

      <dl className="mt-2">
        {bank && <Field label={t("bank")} value={bank} />}
        <Field label={t("accountNumber")} value={accountNumber} copy={accountNumber} digits />
        <Field label={t("accountName")} value={accountName} copy={accountName} />
        <Field label={t("amount")} value={`${price} VND`} copy={amount} />
        {code && (
          <Field
            label={t("transferContent")}
            value={code}
            copy={code}
            hint={t("contentHint")}
            mark
          />
        )}
      </dl>

      <h2 className="mt-8 font-bold">{t("noticeTitle")}</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-muted marker:text-flame">
        <li>{t("noticeContent")}</li>
        <li>{t("noticeLiability")}</li>
        <li>{t("noticeSupport")}</li>
      </ul>
    </Shell>
  );
}
