"use client";

import { useState } from "react";
import { useLocale } from "./Locale";
import Transfer from "./pay/Transfer";

export default function BankTransfer({ order }) {
  const { t } = useLocale();
  // The accounts first shown stay put, so nothing moves while someone is paying.
  const [banks] = useState(order.banks || []);
  const [name, setName] = useState(banks[0]?.bankName);
  const bank = banks.find((item) => item.bankName === name);

  if (!bank) return null;

  const qrBank = name.charAt(0).toUpperCase() + name.slice(1);
  return (
    <Transfer
      total={order.amount}
      amount={order.amount}
      code={order.code}
      bank={bank.bankFullname || bank.bankName}
      accountName={bank.bankAccountName}
      accountNumber={bank.bankAccount}
      qr={`https://img.vietqr.io/image/${qrBank}-${bank.bankAccount}-compact2.jpg?addInfo=${order.code}&amount=${order.amount}`}
      picker={
        banks.length > 1 && (
          <>
            <label htmlFor="bank" className="mt-6 block text-sm text-muted">
              {t("chooseBank")}
            </label>
            <select
              id="bank"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block h-14 w-full rounded-lg border border-ink/40 bg-white px-4 font-semibold capitalize"
            >
              {banks.map((item, i) => (
                <option key={i} value={item.bankName}>
                  {item.bankName}
                </option>
              ))}
            </select>
          </>
        )
      }
    />
  );
}
