"use client";
import { useState, useRef, useEffect } from "react";
import { api } from "../lib/api";
import { useApp } from "./Session";
import { toast } from "sonner";
import {
  Wallet,
  CreditCard,
  X,
  LockKeyhole,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

export function Modal({ title, close, busy, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <div className="stack">
        <div className="between">
          <h2>{title}</h2>
          <button
            className="icon"
            aria-label="Close dialog"
            disabled={!!busy}
            onClick={close}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export default function Checkout({ a, reload }) {
  const { config, refresh } = useApp(),
    [mode, open] = useState(""),
    [busy, wait] = useState(""),
    [error, report] = useState("");
  const path = encodeURIComponent(a._id),
    locked = a.checkout
      ? a.provider === "sslcommerz"
        ? "sslcommerz"
        : "stripe"
      : "";
  const methods = config.methods || config,
    payment = locked === "stripe" ? "Stripe" : "SSLCommerz";
  function show(m) {
    report("");
    open(m);
    if (m === "pay") refresh();
  }
  if (a.payment === "Paid")
    return (
      <div className="between flex line">
        <span className="action row">
          <CheckCircle2 size={17} />
          Paid ·{" "}
          {a.transaction?.startsWith("DEMO-")
            ? "Demo"
            : a.provider === "sslcommerz"
              ? "SSLCommerz"
              : "Stripe"}
        </span>
        <a className="action" href="#payments">
          View receipts ↗
        </a>
      </div>
    );
  if (a.status !== "Pending") return null;
  async function act(key) {
    if (busy) return;
    wait(key);
    report("");
    try {
      if (key === "cancel") {
        await api("/appointments/" + path + "/cancel", {});
        toast.success("Appointment cancelled");
        open("");
      } else if (key === "close") {
        await api("/pay/" + path, { release: true });
        open("");
      } else if (key === "refresh") {
        if (locked === "stripe")
          await api("/verify/" + encodeURIComponent(a.checkout), {});
        if (locked === "sslcommerz") await api("/ssl/status/" + path, {});
        await refresh();
      } else {
        const endpoint = key === "sslcommerz" ? "/ssl/pay/" : "/pay/";
        const r = await api(
          endpoint + path,
          key === "demo" ? { simulate: true } : {},
        );
        if (!r.url) throw Error("Checkout link unavailable.");
        const url = new URL(r.url, location.origin);
        const allowed =
          key === "stripe"
            ? "https://checkout.stripe.com"
            : "https://sandbox.sslcommerz.com";
        if (
          url.origin !== allowed &&
          !(
            url.origin === location.origin &&
            ["/success", "/cancel", "/fail", "/dashboard/patient"].includes(
              url.pathname,
            )
          )
        )
          throw Error("Unexpected checkout address.");
        location.assign(url.href);
        return;
      }
      await reload();
    } catch (e) {
      report(e.message || "Please check your appointment before retrying.");
      await reload();
    } finally {
      wait("");
    }
  }
  return (
    <>
      <div className="between flex line">
        <div>
          <small>
            {locked ? payment + " checkout started" : "Payment due"}
          </small>
          <strong>৳{a.fee}</strong>
        </div>
        <div className="row flex">
          {!locked && (
            <button
              disabled={!!busy}
              className="link"
              onClick={() => show("cancel")}
            >
              Cancel visit
            </button>
          )}
          <button disabled={!!busy} onClick={() => show("pay")}>
            {locked ? "Resume " + payment : "Pay now"}
            <Wallet size={16} />
          </button>
        </div>
      </div>
      {mode && (
        <Modal
          busy={busy}
          close={() => show("")}
          title={mode === "pay" ? "Complete payment" : "Cancel this visit?"}
        >
          <div className="invoice">
            <small>
              {a.mode} · {a.clinic}
            </small>
            <h3>{a.doctorName}</h3>
            {a.date} · {a.start}–{a.end}
            <div className="between line">
              <b>Consultation fee</b>
              <strong>৳{a.fee}</strong>
            </div>
          </div>
          {mode === "cancel" ? (
            <>
              <p>
                This releases your time slot. To book again you will need to
                choose an available time.
              </p>
              <div className="between flex">
                <button
                  className="soft"
                  disabled={!!busy}
                  onClick={() => show("")}
                >
                  Keep visit
                </button>
                <button
                  className="danger"
                  disabled={!!busy}
                  onClick={() => act("cancel")}
                >
                  {busy ? "Cancelling…" : "Cancel appointment"}
                </button>
              </div>
            </>
          ) : (
            <>
              <small className="row">
                <LockKeyhole size={15} />
                Sandbox checkout · Use test details only
              </small>
              {locked && (
                <p>
                  {payment} checkout is already open. If you paid, check your
                  appointment before trying again.
                </p>
              )}
              {[
                ["stripe", "Stripe", "Credit or debit card", CreditCard],
                [
                  "sslcommerz",
                  "SSLCommerz",
                  "Cards and mobile banking",
                  Wallet,
                ],
              ]
                .filter(([key]) => !locked || locked === key)
                .map(([key, name, desc, Icon]) => (
                  <button
                    className={"gateway " + key}
                    key={key}
                    disabled={!!busy || !methods[key]}
                    onClick={() => act(key)}
                  >
                    <Icon />
                    <span>
                      {busy === key
                        ? "Opening…"
                        : (locked ? "Resume " : "Pay with ") + name}
                      <small>{methods[key] ? desc : "Unavailable"}</small>
                    </span>{" "}
                    →
                  </button>
                ))}
              {config.demo &&
                config.localPay &&
                !methods.stripe &&
                !methods.sslcommerz &&
                !locked && (
                  <button disabled={!!busy} onClick={() => act("demo")}>
                    Simulate local payment
                  </button>
                )}
              {locked === "stripe" && (
                <button
                  disabled={!!busy}
                  className="soft"
                  onClick={() => act("close")}
                >
                  Close Stripe checkout to switch methods
                </button>
              )}
              {locked === "sslcommerz" && (
                <small>
                  To switch methods, resume SSLCommerz and cancel on the gateway
                  page. Return here after cancellation.
                </small>
              )}
              <button
                className="link"
                disabled={!!busy}
                onClick={() => act("refresh")}
              >
                <RefreshCw size={16} />
                {busy === "refresh" ? "Checking…" : "Refresh booking status"}
              </button>
            </>
          )}
          {error && <div role="alert">{error}</div>}
        </Modal>
      )}
    </>
  );
}
