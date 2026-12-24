"use client";
import Checkout from "./Checkout";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { api, download } from "../lib/api";
import { useApp, fail } from "./Session";
import { toast } from "sonner";
export default function Visits({ visits, reload, notes }) {
  const { user } = useApp(),
    patient = user.role === "patient";
  const change = (a, action, data = {}) =>
    api("/appointments/" + a._id + "/" + action, data)
      .then(() => {
        toast.success("Appointment updated");
        reload();
      })
      .catch(fail);
  return (
    <section className="appointments">
      <h2>
        {notes
          ? "Consultation records"
          : patient
            ? "My appointments"
            : "Patient queue"}
      </h2>
      {!visits.length && (
        <p>
          {notes
            ? "Your notes and prescriptions appear here after a completed visit."
            : "No appointments yet."}
        </p>
      )}
      {[...visits]
        .sort((a, b) =>
          patient
            ? Number(b.status === "Pending") - Number(a.status === "Pending")
            : 0,
        )
        .map((a) => (
          <article className="panel stack visit" key={a._id}>
            <div className="between flex">
              <h3>{patient ? a.doctorName : a.patientName}</h3>
              <span className={"pill " + a.status}>{a.status}</span>
            </div>
            <div className="visitLine row flex">
              <span>
                <CalendarDays size={16} />
                {a.date}
              </span>
              <span>
                <Clock size={16} />
                {a.start}–{a.end}
              </span>
              <span>
                <MapPin size={16} />
                {a.clinic} · {a.mode}
              </span>
              {(!patient || a.payment === "Paid") && <strong>৳{a.fee}</strong>}
            </div>
            {a.mode === "Online" && !notes && (
              <div className="stack">
                <strong>Online consultation</strong>
                {a.status === "Cancelled" ? <small>This visit was cancelled. No payment is required.</small> : a.payment !== "Paid" ? <small>{patient ? "Complete payment to unlock the video visit." : "Awaiting patient payment."}</small> : !["Confirmed", "In-Progress"].includes(a.status) ? <small>Video access is available during confirmed or in-progress visits.</small> : !a.room ? <button type="button" className="soft" onClick={reload}>Refresh meeting access</button> : <small>Use fictional information only. Jitsi may require the host to sign in.</small>}
              </div>
            )}
            {a.mode === "Online" &&
              a.payment === "Paid" &&
              a.room &&
              ["Confirmed", "In-Progress"].includes(a.status) && (
                <a
                  className="action"
                  style={{display:"inline-block",padding:"12px",border:"1px solid currentColor",borderRadius:12}}
                  target="_blank"
                  rel="noreferrer"
                  href={"https://meet.jit.si/CareSyncDemo" + a.room}
                >
                  Join demo video visit on Jitsi ↗
                </a>
              )}
            {a.symptoms && <p>Visit history — {a.symptoms}</p>}
            {patient && (
              <Checkout a={a} key={a.checkout || "new"} reload={reload} />
            )}
            {!patient && a.status === "Confirmed" && (
              <button
                onClick={() => change(a, "progress", { status: "In-Progress" })}
              >
                Mark attended & start
              </button>
            )}
            {!patient && a.status === "In-Progress" && (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  change(a, "progress", {
                    status: "Completed",
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                  });
                }}
              >
                <label>
                  Consultation notes
                  <textarea required name="notes" />
                </label>
                <label>
                  Digital prescription (demo only)
                  <textarea name="prescription" />
                </label>
                <button>Complete visit & issue notes</button>
              </form>
            )}
            {a.status === "Completed" && (
              <>
                <p>
                  Notes — {a.notes}
                  <br />
                  Prescription — {a.prescription || "None"}
                </p>
                <div className="row flex">
                  <button
                    className="soft"
                    onClick={() =>
                      download(
                        new Blob([
                          "CareSync demo only\n",
                          a.doctorName,
                          " · ",
                          a.date,
                          "\nNotes: ",
                          a.notes,
                          "\nPrescription: ",
                          a.prescription,
                        ]),
                        "visit.txt",
                      )
                    }
                  >
                    Download notes
                  </button>
                  {patient && (
                    <select
                      aria-label="Rate consultation"
                      value={a.rating || ""}
                      onChange={(e) =>
                        change(a, "rate", { rating: +e.target.value })
                      }
                    >
                      <option disabled value="">
                        Rate consultation
                      </option>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} stars
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </>
            )}
          </article>
        ))}
    </section>
  );
}
