import Transfer from "./pay/Transfer";

export default function VirtualTransfer({ order }) {
  const account = order.vitualTx; // the API really spells it this way
  return (
    <Transfer
      total={order.amount}
      amount={order.amount}
      code={order.code}
      bank={account?.bankCode}
      accountName={account?.bankAccountName}
      accountNumber={account?.bankAccountNo}
      qr={account?.qrUrl}
    />
  );
}
