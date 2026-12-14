import OrderPage from "../../components/OrderPage";

export default async function Page({ searchParams }) {
  const { order, redirectURL } = await searchParams;
  return (
    <OrderPage
      path="/virtual/deposits/load-order-info"
      view="virtual"
      code={order}
      redirectURL={redirectURL}
      followReturnUrl
    />
  );
}
