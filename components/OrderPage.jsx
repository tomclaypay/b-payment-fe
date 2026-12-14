"use client";

import { useEffect, useState } from "react";
import { PATIENCE, post } from "../utils/api";
import BankTransfer from "./BankTransfer";
import OrderResult from "./OrderResult";
import SplitTransfer from "./SplitTransfer";
import VirtualTransfer from "./VirtualTransfer";
import NotFound from "./pay/NotFound";
import Shell from "./pay/Shell";

const views = { bank: BankTransfer, virtual: VirtualTransfer, split: SplitTransfer };
const isFinal = (order) => order.status === "SUCCEED" || order.status === "CANCELED";

// Loads an order from `path`, then again every 10 seconds until it is paid or cancelled.
export default function OrderPage({ path, view, code, redirectURL, followReturnUrl }) {
  const [order, setOrder] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let shown = false;
    let stopped = false;
    const giveUp = Date.now() + PATIENCE;
    const stop = () => {
      stopped = true;
      clearInterval(timer);
    };
    const load = async () => {
      try {
        const next = await post(path, { data: encodeURIComponent(code) });
        // Replies can arrive out of order: an old "pending" must not undo a result.
        if (stopped || !next) return;
        shown = true;
        setOrder(next);
        if (!isFinal(next)) return;
        stop();
        if (followReturnUrl && next.returnUrl) window.location = next.returnUrl;
      } catch (error) {
        // Once the details are on screen someone may be copying them: keep them and
        // let the next round try again. The same goes for a first load that was not
        // refused, only lost.
        if (stopped || shown || (!error.refused && Date.now() < giveUp)) return;
        stop();
        setFailed(true);
      }
    };
    const timer = setInterval(load, 10_000);
    load();
    return stop;
  }, [path, code, followReturnUrl]);

  if (failed) return <NotFound />;
  if (!order) return <Shell />;
  if (isFinal(order)) return <OrderResult order={order} redirectURL={redirectURL} />;
  const View = views[view];
  return <View order={order} />;
}
