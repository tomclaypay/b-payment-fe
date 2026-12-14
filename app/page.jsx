import OrderPage from "../components/OrderPage";

export default async function Page({ searchParams }) {
  const { order, redirectURL } = await searchParams;
  return (
    <OrderPage
      path="/orders/load-info"
      view="bank"
      code={order}
      redirectURL={redirectURL}
    />
  );
}
