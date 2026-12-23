"use client";
import { Hospital, ArrowUpRight } from "lucide-react";
import Departments from "../../components/Departments";
import { api } from "../../lib/api";
import { useEffect, useState } from "react";
import { fail } from "../../components/Session";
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
              className="panel clinic"
              key={c}
              href={"/doctors?q=" + encodeURIComponent(c)}
            >
              <div className="between">
                <Hospital />
                <ArrowUpRight size={18} />
              </div>
              <h3>{c}</h3>
              <small>{docs.find((d) => d.clinic === c)?.city}</small>
              <p>
                {docs
                  .filter((d) => d.clinic === c)
                  .map((d) => d.department)
                  .join(" · ")}
              </p>
              <span className="action">View specialists →</span>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
