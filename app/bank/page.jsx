import OrderPage from "../../components/OrderPage";

export default async function Page({ searchParams }) {
  const { order, redirectURL } = await searchParams;
  return (
    <OrderPage
      path="/bank/deposits/load-order-info"
      view="bank"
      code={order}
      redirectURL={redirectURL}
      followReturnUrl
    />
  );
}
