"use client";
import { api } from "../lib/api";
import { useApp, fail } from "./Session";
import { toast } from "sonner";
export default function Admin({ overview: o, reload }) {
  const { user, config, refresh } = useApp();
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
      <div className="panel">
        <h3>
          {o.users.length} users · {o.summary[0]?.active || 0} active visits · ৳
          {o.summary[0]?.revenue || 0} paid
        </h3>
        <p>
          Top specialties —{" "}
          {o.top.map((t) => t._id + " (" + t.count + ")").join(", ") ||
            "No bookings"}
        </p>
      </div>
      <section>
        <h2>Doctors & accounts</h2>
        {o.users.map((u) => (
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
                  onChange={(e) => update({ role: e.target.value }, u._id)}
                >
                  <option>patient</option>
                  {u.license && <option>operator</option>}
                  <option>admin</option>
                </select>
                <button
                  onClick={() => update({ suspended: !u.suspended }, u._id)}
                >
                  {u.suspended ? "Reactivate" : "Suspend"}
                </button>
              </div>
            )}
          </article>
        ))}
      </section>
      <section>
        <h2>Departments</h2>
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
      <section id="queue">
        <h2>Booking & transaction audit</h2>
        {o.records.map((a) => (
          <div className="panel" key={a._id}>
            {a.date} · {a.patientName} · {a.doctorName} · {a.status} · ৳{a.fee}{" "}
            · {a.payment}
            <small>
              {a._id} / {a.transaction} {a.paidAt}
            </small>
          </div>
        ))}
      </section>
      <h2>Support tickets</h2>
      {o.tickets.map((t) => (
        <div className="panel" key={t._id}>
          {t._id.slice(0, 8)} · {t.name} · {t.email}
          <h3>{t.subject}</h3>
          <p>{t.message}</p>
        </div>
      ))}
    </>
  );
}
