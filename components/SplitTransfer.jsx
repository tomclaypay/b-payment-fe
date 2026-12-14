"use client";

import { useState } from "react";
import { formatPrice } from "../utils/format";
import { useLocale } from "./Locale";
import Transfer from "./pay/Transfer";

// A deposit paid in several transfers. The choice is kept by position.
export default function SplitTransfer({ order }) {
  const { locale, t } = useLocale();
  const [current, setCurrent] = useState(0);
  const transaction = order.vitualTx?.[current]; // the API really spells it this way

  if (!transaction) return null;

  const paid = transaction.status === "SUCCEED";
  const done = t("transferDone", { n: current + 1 });
  return (
    <Transfer
      total={order.amount}
      totalLabel={t("depositTotal")}
      title={paid ? done : null}
      amount={transaction.amount}
      bank={transaction.bankName}
      accountName={transaction.bankAccountName}
      accountNumber={transaction.bankAccountNo}
      qr={transaction.status === "INITIAL" ? transaction.qrUrl : null}
      before={
        <>
          <p id="transfers" className="font-bold">
            {t("transfersInDeposit")}
          </p>
          <ul aria-labelledby="transfers" className="mb-10 mt-3 space-y-2">
            {order.vitualTx.map((item, i) => (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={i === current}
                  className={`flex min-h-[56px] w-full flex-wrap items-center gap-x-4 rounded-lg border-2 px-4 py-2 text-left ${
                    i === current ? "border-ink bg-mist" : "border-ink/15 hover:border-ink/40"
                  }`}
                  onClick={() => setCurrent(i)}
                >
                  <span className="w-28">{t("transferNumber", { n: i + 1 })}</span>
                  <span className="flex-1 font-semibold">{formatPrice(item.amount, locale)}</span>
                  {item.status === "SUCCEED" && (
                    <span className="text-sm font-semibold text-paid">{t("received")}</span>
                  )}
                  {item.status === "INITIAL" && (
                    <span className="text-sm text-muted">{t("pending")}</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </>
      }
      stand={
        paid && (
          <>
            <svg
              viewBox="0 0 64 64"
              className="mx-auto h-16 w-16 text-paid"
              aria-hidden="true"
            >
              <circle cx="32" cy="32" r="32" fill="currentColor" />
              <path
                d="M19 33l9 9 17-19"
                fill="none"
                stroke="#fff"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className="mt-3 font-semibold">{done}</p>
          </>
        )
      }
    />
  );
}
