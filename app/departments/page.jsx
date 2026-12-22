"use client";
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
      <h2>Clinics & departments</h2>
      <Departments />
      <section>
        <h2>Featured clinics</h2>
        <div className="grid">
          {[...new Set(docs.map((d) => d.clinic))].map((c) => (
            <a
              className="panel"
              key={c}
              href={"/doctors?q=" + encodeURIComponent(c)}
            >
              <h3>{c}</h3>
              <p>
                {docs
                  .filter((d) => d.clinic === c)
                  .map((d) => d.department)
                  .join(" · ")}
              </p>
              View specialists →
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
