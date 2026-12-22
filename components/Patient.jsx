"use client";
import { api, download } from "../lib/api";
import { useApp, fail } from "./Session";
import Visits from "./Visits";
export default function Patient({ visits, reload }) {
  const { user } = useApp();
  return (
    <>
      <div className="row flex">
        <a className="btn" href="/doctors">
          Book a visit
        </a>
        {user.saved?.length > 0 && (
          <a className="action" href={"/doctors?ids=" + user.saved.join(",")}>
            Saved specialists ({user.saved.length})
          </a>
        )}
      </div>
      <Visits visits={visits} reload={reload} />
      <h2>Payment history</h2>
      {!visits.some((a) => a.payment === "Paid") && <p>No paid visits.</p>}
      {visits
        .filter((a) => a.payment === "Paid")
        .map((a) => (
          <div key={a._id} className="panel between flex">
            <div>
              {a.date} · {a.doctorName} · ৳{a.fee}
              <small>{a.transaction}</small>
            </div>
            <button
              onClick={() =>
                api("/receipt/" + a._id)
                  .then((blob) => download(blob, "CareSync-receipt.pdf"))
                  .catch(fail)
              }
            >
              PDF receipt
            </button>
          </div>
        ))}
    </>
  );
}
