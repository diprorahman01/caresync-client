"use client";
import { api, download } from "../lib/api";
import { useApp, fail } from "./Session";
import Agenda from "./Agenda";
import Visits from "./Visits";
import { CalendarPlus, ArrowUpRight, Download } from "lucide-react";
export default function Patient({ visits, reload, page }) {
  const { user } = useApp(),
    paid = visits.filter((a) => a.payment === "Paid"),
    saved = user.saved || [];
  if (page === "saved")
    return (
      <div className="panel">
        <h3>Your shortlist</h3>
        <p>
          {saved.length
            ? saved.length + " saved specialists"
            : "Use the heart on a doctor’s profile to save it here."}
        </p>
        <a
          className="btn"
          href={
            saved.length
              ? "/doctors?ids=" + encodeURIComponent(saved.join(","))
              : "/doctors"
          }
        >
          {saved.length ? "View saved specialists" : "Explore specialists"}
          <ArrowUpRight size={16} />
        </a>
      </div>
    );
  if (page === "payments")
    return (
      <>
        <div className="panel between flex">
          <h3>Payment history</h3>
          <span className="pill">{paid.length} paid</span>
        </div>
        {!paid.length && <p>Receipts will appear here after payment.</p>}
        {paid.map((a) => (
          <article className="panel between flex" key={a._id}>
            <div>
              <small>
                {a.date} ·{" "}
                {a.transaction?.startsWith("DEMO-")
                  ? "Demo"
                  : a.provider === "sslcommerz"
                    ? "SSLCommerz"
                    : "Stripe"}
              </small>
              <h3>
                {a.doctorName} · ৳{a.fee}
              </h3>
              <small>{a.transaction}</small>
            </div>
            <button
              className="soft"
              onClick={() =>
                api("/receipt/" + encodeURIComponent(a._id))
                  .then((b) => download(b, "CareSync-" + a.date + ".pdf"))
                  .catch(fail)
              }
            >
              <Download size={16} />
              PDF receipt
            </button>
          </article>
        ))}
      </>
    );
  return (
    <>
      {page !== "notes" && (
        <div className="between flex visitTools">
          <a className="btn" href="/doctors">
            <CalendarPlus size={17} />
            Book a visit
          </a>
          <a href="#payments" className="action">
            Payment history ↗
          </a>
        </div>
      )}
      {page === "overview" && <Agenda visits={visits} />}
      <Visits
        notes={page === "notes"}
        visits={
          page === "notes"
            ? visits.filter((a) => a.status === "Completed")
            : visits
        }
        reload={reload}
      />
    </>
  );
}
