"use client";
import { useState, useEffect } from "react";
import { api } from "../../lib/api";
import { fail, useApp } from "../../components/Session";
import Doctor from "../../components/Doctor";
import Booking from "../../components/Booking";
export default function Doctors() {
  const { config } = useApp(),
    [result, set] = useState(null),
    [doc, choose] = useState(null),
    [q, query] = useState(null);
  useEffect(() => {
    const p = Object.fromEntries(new URLSearchParams(location.search));
    if (p.id) p.ids = p.id;
    query(p);
  }, []);
  useEffect(() => {
    if (!q) return;
    let live = true;
    api("/doctors?" + new URLSearchParams(q))
      .then((x) => {
        if (live) {
          set(x);
          if (q.id) choose(x.docs[0]);
        }
      })
      .catch(fail);
    return () => {
      live = false;
    };
  }, [q]);
  const page = +(q?.page || 1);
  return (
    <>
      <div className="overline">Specialist directory</div>
      <h2>{q?.ids && !q.id ? "Saved specialists" : "Find your doctor"}</h2>
      <p>Compare consultation fees and choose a convenient time.</p>
      {q && (
        <form className="filters" action="/doctors">
          <input
            aria-label="Search"
            name="q"
            defaultValue={q.q}
            placeholder="Name or specialty"
          />
          <input
            name="city"
            aria-label="City"
            defaultValue={q.city}
            placeholder="City"
          />
          <select
            name="department"
            aria-label="Department"
            key={config.departments.length}
            defaultValue={q.department}
          >
            <option value="">All departments</option>
            {config.departments.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          {["min", "max"].map((k) => (
            <input
              aria-label={k + " fee"}
              key={k}
              name={k}
              type="number"
              min="0"
              placeholder={k + " ৳"}
              defaultValue={q[k]}
            />
          ))}
          <select aria-label="Sort" name="sort" defaultValue={q.sort}>
            <option value="rating">Top rated</option>
            <option value="name">Name A–Z</option>
          </select>
          <button>Search</button>
        </form>
      )}
      {doc && (
        <Booking
          initialSlot={q?.slot}
          key={doc._id}
          doc={doc}
          close={() => choose(null)}
        />
      )}
      <p>
        {result ? result.total + " specialists found" : "Searching…"} ·{" "}
        <a className="action" href="/doctors">
          Clear filters
        </a>
      </p>
      {result?.total === 0 && (
        <div className="panel">
          <h3>No matching specialists</h3>
          <p>Try another city or broaden your fee range.</p>
        </div>
      )}
      <div className="grid">
        {result?.docs.map((d) => (
          <Doctor
            key={d._id}
            d={d}
            choose={(d) => {
              choose(d);
              requestAnimationFrame(() =>
                document.querySelector(".booking")?.scrollIntoView(),
              );
            }}
          />
        ))}
      </div>
      {result?.total > 6 && (
        <section className="between">
          {[-1, 1].map((i) => (
            <button
              key={i}
              disabled={i < 0 ? page <= 1 : page * 6 >= result.total}
              onClick={() => {
                choose(null);
                query({ ...q, page: page + i });
              }}
            >
              {i < 0 ? "Previous" : "Next"}
            </button>
          ))}
        </section>
      )}
    </>
  );
}
