"use client";
import { useEffect, useState } from "react";
import { CircleCheck, Clock, ArrowRight } from "lucide-react";
import { api } from "../lib/api";
export default function Outcome({ status }) {
  const [message, set] = useState("Checking appointment…");
  useEffect(() => {
    const q = new URLSearchParams(location.search),
      session = q.get("session"),
      booking = q.get("booking");
    if (session && status === "success")
      api("/verify/" + encodeURIComponent(session), {})
        .then((v) => set(v.paid ? "Payment verified" : "Payment pending"))
        .catch(() =>
          set("Could not verify the payment. Check your dashboard."),
        );
    else if (booking && status === "cancel")
      api("/pay/" + encodeURIComponent(booking), { release: true })
        .then(() => set("Checkout closed. Check your appointment status."))
        .catch(() => set("Check your appointment status."));
    else
      set(
        status === "success"
          ? "Check your payment and booking status in the dashboard."
          : status === "fail"
            ? "Payment could not be completed."
            : "Checkout cancelled.",
      );
  }, [status]);
  return (
    <div className="panel narrow result stack">
      {message === "Payment verified" ? (
        <CircleCheck size={52} />
      ) : (
        <Clock size={45} />
      )}
      <small>CareSync · Sandbox checkout</small>
      <h2 aria-live="polite">{message}</h2>
      <p>
        Check your appointment and payment history before starting another
        checkout.
      </p>
      <a className="btn" href="/dashboard/patient">
        My appointments <ArrowRight size={17} />
      </a>
    </div>
  );
}
