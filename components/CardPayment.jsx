"use client";

import { useEffect, useState } from "react";
import { methods } from "../constants";
import { PATIENCE, post } from "../utils/api";
import { useLocale } from "./Locale";
import NotFound from "./pay/NotFound";
import Result from "./pay/Result";
import Shell from "./pay/Shell";
import { useToast } from "./Toast";

const patternPhone = /([0-9. -+]{8,15})/;
const patternEmail =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

// Each check returns the key of its message, not the text, so an error already on
// screen follows the language.
const checks = {
  fullname: (value) => (value ? null : "fullnameRequired"),
  mobile: (value) =>
    !value ? "mobileRequired" : patternPhone.test(value) ? null : "mobileInvalid",
  email: (value) =>
    !value ? "emailRequired" : patternEmail.test(value) ? null : "emailInvalid",
  address: (value) => (value ? null : "addressRequired"),
};

// Over half of this page's code. Loaded once the form is showing, not before.
const loadCrypto = () => import("../utils/crypto");

export default function CardPayment({ code }) {
  const { t } = useLocale();
  const notify = useToast();
  const [order, setOrder] = useState(null);
  const [failed, setFailed] = useState(false);

  const showReason = (error) => error.reason && notify(error.reason, 3000);

  useEffect(() => {
    const giveUp = Date.now() + PATIENCE;
    let timer;
    const load = () =>
      post("/card/deposits/load-order-info", { data: encodeURIComponent(code) }).then(
        (next) => {
          if (!next) return;
          setOrder(next);
          if (next.cardTx?.checkoutUrl) window.location = next.cardTx.checkoutUrl;
        },
        (error) => {
          if (!error.refused && Date.now() < giveUp) {
            timer = setTimeout(load, 5000);
            return;
          }
          showReason(error);
          setFailed(true);
        }
      );
    load();
    return () => clearTimeout(timer);
  }, [code]);

  if (failed) return <NotFound />;
  if (!order) return <Shell />;
  return (
    <Shell
      amount={order.amount}
      label={t("amount")}
      summary={
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-1">
          <dt>{t("reference")}</dt>
          <dd className="break-words font-semibold">{order.ref}</dd>
          <dt>{t("description")}</dt>
          <dd className="break-words font-semibold">{order.code}</dd>
        </dl>
      }
    >
      {order.status === "PENDING" ? (
        <CardForm code={code} savedMethod={order.cardTx?.paymentMethodCode} onError={showReason} />
      ) : (
        <CardResult order={order} />
      )}
    </Shell>
  );
}

function CardResult({ order }) {
  const { t } = useLocale();

  if (order.status === "SUCCEED")
    return <Result ok title={t("succeedTitle")} text={t("succeedText")} />;
  if (order.status === "CANCELED")
    return <Result title={t("canceledTitle")} text={t("canceledText")} />;
  if (order.status === "ERROR")
    return (
      <Result title={t("failedTitle")} text={order.error && String(order.error)}>
        <button type="button" className="button" onClick={() => window.location.reload()}>
          {t("reload")}
        </button>
      </Result>
    );
  return null;
}

function CardForm({ code, savedMethod, onError }) {
  const { t } = useLocale();
  const [form, setForm] = useState({ fullname: "", mobile: "", email: "", address: "" });
  const [method, setMethod] = useState(savedMethod || methods[0].name);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadCrypto().catch(() => {}); // submitting tries again
  }, []);

  const check = (name, value) =>
    setErrors((all) => ({ ...all, [name]: checks[name](value) }));

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;
    const found = Object.fromEntries(
      Object.entries(form).map(([name, value]) => [name, checks[name](value)])
    );
    setErrors(found);
    if (Object.values(found).some(Boolean)) return;

    setSending(true);
    try {
      const { rsaEncrypt } = await loadCrypto();
      const { fullname, mobile, email, address } = form;
      const data = rsaEncrypt(process.env.PUPLIC_KEY, {
        fullname,
        mobile,
        email,
        address,
        paymentMethodCode: method,
        hashId: code,
      });
      const reply = await post("/card/deposits/create-order", { data });
      if (reply?.checkoutUrl) window.location = reply.checkoutUrl;
    } catch (error) {
      onError(error);
    }
    setSending(false);
  };

  const field = (name, type = "text", checkWhileTyping = false) => {
    const error = errors[name];
    const change = (value) => {
      setForm((all) => ({ ...all, [name]: value }));
      if (checkWhileTyping) check(name, value);
    };
    return (
      <div className="field">
        <label htmlFor={name}>{t(name)}</label>
        <div className="field__box">
          <input
            id={name}
            type={type}
            autoComplete="off"
            value={form[name]}
            onChange={(e) => change(e.target.value)}
            onBlur={(e) => check(name, e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${name}-error` : undefined}
          />
          {form[name] && (
            // A shortcut for the mouse; mousedown is stopped so the field keeps focus.
            <svg
              viewBox="0 0 1024 1024"
              fill="currentColor"
              className="field__clear"
              aria-hidden="true"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => change("")}
            >
              <path d="M467 512 376 422Q367 412 367 399Q367 386 376 376Q386 367 399 367Q412 367 422 376L512 467L602 376Q616 363 634 368Q651 373 656 390Q661 408 648 422L557 512L648 602Q661 616 656 634Q651 651 634 656Q616 661 602 648L512 557L422 648Q412 657 399 657Q386 657 376 648Q367 638 367 625Q367 612 376 602ZM512 896Q675 892 784 784Q892 675 896 512Q892 349 784 240Q675 132 512 128Q349 132 240 240Q132 349 128 512Q132 675 240 784Q349 892 512 896ZM512 960Q322 955 196 828Q69 702 64 512Q69 322 196 196Q322 69 512 64Q702 69 828 196Q955 322 960 512Q955 702 828 828Q702 955 512 960Z" />
            </svg>
          )}
          {error && (
            <p id={`${name}-error`} className="field__error">
              {t(error)}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      <h1 className="text-2xl font-bold lg:text-3xl">{t("cardTitle")}</h1>
      <p className="mt-2 text-muted">{t("cardIntro")}</p>

      <form autoComplete="off" className="mt-8" onSubmit={submit}>
        <fieldset className="mb-6">
          <legend className="mb-2 font-semibold">{t("cardType")}</legend>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {methods.map(({ name, label, logo }) => (
              <label key={name}>
                <input
                  type="radio"
                  name="paymentMethodCode"
                  value={name}
                  checked={method === name}
                  onChange={() => setMethod(name)}
                  className="peer sr-only"
                />
                <img
                  src={logo}
                  alt={label}
                  className="w-full cursor-pointer rounded-lg border-2 border-ink/15 bg-white py-1 hover:border-ink/40 peer-checked:border-ink peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
                />
              </label>
            ))}
          </div>
        </fieldset>

        {field("fullname", "text", true)}
        {field("mobile", "tel")}
        {field("email", "email")}
        {field("address", "text", true)}

        <button type="submit" className="button mt-4 w-full" disabled={sending}>
          {t("pay")}
          {sending && (
            <span className="sending">
              <svg viewBox="25 25 50 50" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          )}
        </button>
      </form>
    </>
  );
}
