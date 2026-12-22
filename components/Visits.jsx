"use client";
import { api, download } from "../lib/api";
import { useApp, fail } from "./Session";
import { toast } from "sonner";
export default function Visits({ visits, reload }) {
  const { user, config } = useApp(),
    patient = user.role === "patient";
  const change = (a, action, data = {}) =>
    api("/appointments/" + a._id + "/" + action, data)
      .then(() => {
        toast.success("Appointment updated");
        reload();
      })
      .catch(fail);
  return (
    <section id="queue">
      <h2>{patient ? "My appointments" : "Patient queue"}</h2>
      {!visits.length && <p>No appointments yet.</p>}
      {visits.map((a) => (
        <article className="panel stack" key={a._id}>
          <div className="between flex">
            <h3>{patient ? a.doctorName : a.patientName}</h3>
            <span className="pill">{a.status}</span>
          </div>
          <div>
            {a.date} · {a.start}–{a.end} · {a.mode} · {a.clinic} · ৳{a.fee} ·{" "}
            {a.payment}
          </div>
          {a.mode === "Online" &&
            a.room &&
            ["Confirmed", "In-Progress"].includes(a.status) && (
              <a
                className="action"
                target="_blank"
                rel="noreferrer"
                href={"https://meet.jit.si/CareSyncDemo" + a.room}
              >
                Join demo video visit on Jitsi ↗
              </a>
            )}
          {a.symptoms && <p>Visit history — {a.symptoms}</p>}
          {patient && a.status === "Pending" && (
            <div className="row flex">
              <button
                onClick={() =>
                  api("/pay/" + a._id, { simulate: config.localPay })
                    .then((v) => location.assign(v.url))
                    .catch((e) => {
                      fail(e);
                      location.assign("/fail");
                    })
                }
              >
                {config.localPay ? "Simulate demo payment" : "Pay via Stripe"}
              </button>
              <button
                className="soft"
                onClick={async () => {
                  try {
                    if (a.checkout)
                      await api("/pay/" + a._id, { release: true });
                    await change(a, "cancel");
                  } catch (e) {
                    fail(e);
                  }
                }}
              >
                Cancel appointment
              </button>
            </div>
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
