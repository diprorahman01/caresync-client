"use client";
import { useState } from "react";
import { api } from "../lib/api";
import { useApp, fail } from "./Session";
import { toast } from "sonner";
export default function Admin({ overview: o, reload, page }) {
  const { user, config, refresh } = useApp();
  const [search, set] = useState("");
  function update(data, id) {
    api(
      "/admin/" + (id ? "users/" + id : "departments"),
      data,
      id ? "PATCH" : "POST",
    )
      .then(() => {
        reload();
        refresh();
        toast.success("Updated");
      })
      .catch(fail);
  }
  return (
    <>
      {page === "overview" && (
        <>
          <div className="panel stack">
            <h3>Bookings by specialty</h3>
            {o.top.length ? (
              o.top.map((t) => (
                <div key={t._id}>
                  <div className="between">
                    <b>{t._id}</b>
                    {t.count}
                  </div>
                  <progress
                    value={t.count}
                    max={Math.max(...o.top.map((d) => d.count))}
                  />
                </div>
              ))
            ) : (
              <p>Booking trends appear after the first visit.</p>
            )}
          </div>
          <h2 className="sub">Recent transactions</h2>
        </>
      )}
      {page === "accounts" && (
        <section>
          <input
            type="search"
            placeholder="Search by name, role or email"
            aria-label="Search accounts"
            value={search}
            onChange={(e) => set(e.target.value)}
          />
          <div className="stack line">
            {o.users
              .filter((u) =>
                [u.name, u.email, u.role]
                  .join(" ")
                  .toLowerCase()
                  .includes(search.toLowerCase()),
              )
              .map((u) => (
                <article className="panel stack" key={u._id}>
                  <h3>
                    {u.name} · {u.role} {u.suspended ? " · Suspended" : ""}
                  </h3>
                  <div>{u.email}</div>
                  {u.role === "operator" && (
                    <>
                      <p>
                        {u.department} · {u.clinic} · {u.license} ·{" "}
                        {u.verified ? "Verified" : u.review || "Pending"}{" "}
                        {u.certificate && (
                          <a
                            className="action"
                            target="_blank"
                            rel="noreferrer"
                            href={u.certificate}
                          >
                            Review certificate ↗
                          </a>
                        )}
                      </p>
                      <div className="row flex">
                        {["Approved", "Rejected", "Pending"].map((review) => (
                          <button
                            key={review}
                            className="soft"
                            onClick={() => update({ review }, u._id)}
                          >
                            {review === "Pending"
                              ? "Remove verification"
                              : review === "Approved"
                                ? "Approve"
                                : "Reject"}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {u._id !== user._id && (
                    <div className="row flex">
                      <select
                        aria-label="Change role"
                        value={u.role}
                        onChange={(e) =>
                          update({ role: e.target.value }, u._id)
                        }
                      >
                        <option>patient</option>
                        {u.license && <option>operator</option>}
                        <option>admin</option>
                      </select>
                      <button
                        onClick={() =>
                          update({ suspended: !u.suspended }, u._id)
                        }
                      >
                        {u.suspended ? "Reactivate" : "Suspend"}
                      </button>
                    </div>
                  )}
                </article>
              ))}
          </div>
        </section>
      )}
      {page === "departments" && (
        <section className="panel">
          <h3>Manage specialties</h3>
          <p>Select a department to remove it from the directory.</p>
          <div className="row flex">
            {config.departments.map((name) => (
              <button
                className="soft"
                key={name}
                onClick={() => update({ name, remove: true })}
              >
                {name} ×
              </button>
            ))}
          </div>
          <form
            className="filters"
            onSubmit={(e) => {
              e.preventDefault();
              update({ name: e.currentTarget.dept.value });
              e.currentTarget.reset();
            }}
          >
            <input required name="dept" placeholder="Department name" />
            <button>Add department</button>
          </form>
        </section>
      )}
      {["queue", "overview"].includes(page) && (
        <section>
          {!o.records.length && <p>No transactions yet.</p>}
          {(page === "overview" ? o.records.slice(0, 5) : o.records).map(
            (a) => (
              <div className="panel" key={a._id}>
                {a.date} · {a.patientName} · {a.doctorName} · {a.status} · ৳
                {a.fee} · {a.payment}
                <small>
                  Gateway · {a.provider === "stripe" ? "Stripe" :
                    a.provider === "sslcommerz" ? "SSLCommerz" :
                    a.provider === "demo" ? "Local demo" :
                    a.payment === "Paid" || a.transaction ? "Not recorded" : "None selected"}
                </small>
                <small>
                  Booking {a._id}{a.transaction && " · Transaction " + a.transaction} {a.paidAt}
                </small>
              </div>
            ),
          )}
        </section>
      )}
      {page === "tickets" && (
        <>
          {!o.tickets.length && <p>No support tickets yet.</p>}
          {o.tickets.map((t) => (
            <div className="panel" key={t._id}>
              {t._id.slice(0, 8)} · {t.name} · {t.email}
              <h3>{t.subject}</h3>
              <p>{t.message}</p>
            </div>
          ))}
        </>
      )}
    </>
  );
}
