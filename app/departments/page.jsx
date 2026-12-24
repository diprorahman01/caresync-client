"use client";
import { Hospital, ArrowUpRight } from "lucide-react";
import Departments from "../../components/Departments";
import { api } from "../../lib/api";
import { useEffect, useState } from "react";
import { fail } from "../../components/Session";
const clinicArtwork = {
  "Maple Medical Centre": "maple",
  "Bluebell Clinic": "bluebell",
  "Lakeview Health": "lakeview",
};
export default function Clinics() {
  const [docs, set] = useState([]);
  useEffect(() => {
    api("/doctors?limit=24")
      .then((x) => set(x.docs))
      .catch(fail);
  }, []);
  return (
    <>
      <div className="overline">Care directory</div>
      <h2>Clinics & departments</h2>
      <p>
        Choose a department to compare specialists, or browse by clinic below.
      </p>
      <Departments />
      <section>
        <h2>Featured clinics</h2>
        <div className="grid">
          {[...new Set(docs.map((d) => d.clinic))].map((c) => (
            <a
              className="panel clinic clinicCard"
              key={c}
              href={"/doctors?q=" + encodeURIComponent(c)}
            >
              <div className="clinicArtwork">
                {Object.hasOwn(clinicArtwork, c)
                  ? <img src={"/specialties/" + clinicArtwork[c] + ".webp"} alt="" loading="lazy" />
                  : <Hospital size={54} aria-hidden="true" />}
              </div>
              <div className="clinicDetails">
                <div className="between">
                  <small>{docs.find((d) => d.clinic === c)?.city}</small>
                  <ArrowUpRight size={18} />
                </div>
                <h3>{c}</h3>
                <p>{[...new Set(docs.filter(d => d.clinic === c).map(d => d.department))].join(" · ")}</p>
                <span className="action">View specialists →</span>
              </div>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
