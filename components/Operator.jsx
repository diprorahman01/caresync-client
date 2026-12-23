"use client";
import { useState } from "react";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";
import Visits from "./Visits";
import { toast } from "sonner";
export default function Operator({ visits, slots, stats, reload, page }) {
  const { user } = useApp(),
    [edit, set] = useState(null);
  function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    api("/slots", { ...Object.fromEntries(new FormData(form)), _id: edit?._id })
      .then(() => {
        form.reset();
        set(null);
        reload();
        toast.success("Schedule saved");
      })
      .catch(fail);
  }
  return (
    <>
      {["earnings", "overview"].includes(page) && (
        <div className="panel stack">
          <h3>Monthly performance</h3>
          {!stats.months.length && (
            <p>Your chart will appear after your first booking.</p>
          )}
          {stats.months.map((m) => (
            <div key={m.month}>
              <div className="between flex">
                <b>{m.month}</b>
                <span>
                  {m.appointments} visits · ৳{m.revenue} ·{" "}
                  {m.rating?.toFixed(1) || "No ratings"}
                </span>
              </div>
              <progress
                aria-label="Revenue"
                value={m.revenue}
                max={Math.max(1, ...stats.months.map((m) => m.revenue))}
              />
            </div>
          ))}
        </div>
      )}
      {page === "schedule" &&
        (!user.verified ? (
          <p>
            Verification — {user.review || "Pending"}. Contact support for help.
          </p>
        ) : (
          <section className="panel" id="schedule">
            <h2>Manage schedule</h2>
            <form
              className="filters"
              key={edit?._id || "create"}
              onSubmit={submit}
            >
              {["date", "start", "end", "fee"].map((k) => (
                <label key={k}>
                  {k}
                  <input
                    name={k}
                    required
                    type={
                      k === "date" ? "date" : k === "fee" ? "number" : "time"
                    }
                    defaultValue={edit?.[k]}
                  />
                </label>
              ))}
              <label>
                Mode
                <select name="mode" defaultValue={edit?.mode}>
                  <option>Online</option>
                  <option>In-person</option>
                </select>
              </label>
              <button>{edit ? "Save changes" : "Add slot"}</button>
              {edit && (
                <button type="button" onClick={() => set(null)}>
                  Cancel
                </button>
              )}
            </form>
            <details>
              <summary>Available slots ({slots.length}) · Dhaka time</summary>
              {slots.map((s) => (
                <div className="between line flex" key={s._id}>
                  {s.date} · {s.start}–{s.end} · {s.mode} · ৳{s.fee}
                  <div className="row">
                    <button
                      className="soft"
                      onClick={() => {
                        set(s);
                        document.getElementById("schedule").scrollIntoView();
                      }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() =>
                        api("/slots/" + s._id, null, "DELETE")
                          .then(reload)
                          .catch(fail)
                      }
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </details>
          </section>
        ))}
      {["queue", "overview"].includes(page) && (
        <Visits visits={visits} reload={reload} />
      )}
    </>
  );
}
