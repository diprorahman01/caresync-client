"use client";
import { useEffect, useState } from "react";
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
          ? "Check your booking confirmation in your dashboard."
          : status === "fail"
            ? "Payment could not be completed. Please retry."
            : "Checkout cancelled.",
      );
  }, [status]);
  return (
    <div className="panel narrow">
      <h2>{message}</h2>
      <a className="btn" href="/dashboard/patient">
        My appointments
      </a>
    </div>
  );
}
