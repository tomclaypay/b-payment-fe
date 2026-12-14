import CardPayment from "../../components/CardPayment";

export default async function Page({ searchParams }) {
  const { order } = await searchParams;
  return <CardPayment code={order} />;
}
