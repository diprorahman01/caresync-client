"use client";
import { doctorPortrait } from "../lib/portraits.mjs";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Bookmark,
} from "lucide-react";
import Link from "next/link";
import { api } from "../lib/api";
import { useApp, fail } from "./Session";

function today() {
  return new Date(Date.now() + 21600000).toISOString().slice(0, 10);
}
function label(date, format) {
  return new Date(date).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    ...format,
  });
}
function Schedule({ doctor: d, dates }) {
  const { user, setUser } = useApp();
  const [slots, setSlots] = useState(null);
  const [retry, refresh] = useState(0);
  const profile = "/doctors?id=" + encodeURIComponent(d._id);
  useEffect(() => {
    let live = true;
    setSlots(null);
    api("/doctors/" + encodeURIComponent(d._id))
      .then((data) => {
        if (live) setSlots(data);
      })
      .catch(() => {
        if (live) setSlots(false);
      });
    return () => {
      live = false;
    };
  }, [d._id, retry]);
  return (
    <div className="schedule">
      <Link className="specialist" href={profile}>
        <img alt="" src={doctorPortrait(d)} />
        <span>
          <b>
            {d.name} <BadgeCheck size={17} />
          </b>
          <small>
            {d.department} · {d.city}
          </small>
        </span>
      </Link>
      <strong>{d.fee != null ? "৳" + d.fee : "—"}</strong>
      {slots === false ? (
        <button className="link reloadTimes" onClick={() => refresh(retry + 1)}>
          Retry loading times
        </button>
      ) : (
        dates.map((date) => {
          const available = slots?.filter((s) => s.date === date);
          return (
            <div className="times" key={date}>
              <small>{label(date, { day: "numeric", month: "short" })}</small>
              {!slots
                ? "…"
                : !available.length
                  ? "—"
                  : available.map((s) => {
                      const title = [
                        d.name,
                        date,
                        s.start,
                        s.mode,
                        "৳" + s.fee,
                      ].join(" · ");
                      return (
                        <Link
                          key={s._id}
                          href={profile + "&slot=" + encodeURIComponent(s._id)}
                          prefetch={false}
                          aria-label={title}
                          title={title}
                        >
                          {s.start}
                        </Link>
                      );
                    })}
            </div>
          );
        })
      )}
      {user?.role === "patient" ? (
        <button
          className="icon"
          aria-label={"Save " + d.name}
          aria-pressed={!!user.saved?.includes(d._id)}
          onClick={() =>
            api("/saved/" + d._id, {})
              .then(setUser)
              .catch(fail)
          }
        >
          <Bookmark
            size={20}
            fill={user.saved?.includes(d._id) ? "currentColor" : "none"}
          />
        </button>
      ) : (
        <Link href={profile} aria-label={"View " + d.name}>
          <ArrowUpRight size={21} />
        </Link>
      )}
    </div>
  );
}
export default function VisitBoard({ docs }) {
  const { config } = useApp();
  const [category, filter] = useState("");
  const [results, update] = useState(null);
  const [offset, move] = useState(0);
  const [start, setStart] = useState("");
  useEffect(() => {
    setStart(today());
    const timer = setInterval(() => setStart(today()), 60000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!category) return;
    let live = true;
    api("/doctors?limit=3&department=" + encodeURIComponent(category))
      .then((r) => {
        if (live) update(r.docs);
      })
      .catch((e) => {
        if (live) {
          update([]);
          fail(e);
        }
      });
    return () => {
      live = false;
    };
  }, [category]);
  const rows = category ? results : docs;
  const dates = start
    ? [0, 1, 2].map((n) =>
        new Date(Date.parse(start) + (n + offset) * 86400000)
          .toISOString()
          .slice(0, 10),
      )
    : [];
  return (
    <section className="board" aria-label="Appointment availability">
      <div className="boardHead">
        <h2>Book a visit</h2>
        <div className="dateRange">
          <button
            className="icon"
            disabled={!offset}
            aria-label="Previous three days"
            onClick={() => move(offset - 3)}
          >
            <ChevronLeft size={18} />
          </button>
          {start
            ? dates
                .filter((_, i) => i !== 1)
                .map((d) => label(d, { day: "numeric", month: "short" }))
                .join(" – ")
            : "…"}
          <button
            className="icon"
            aria-label="Next three days"
            onClick={() => move(offset + 3)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <Link
          href={
            category
              ? "/doctors?department=" + encodeURIComponent(category)
              : "/doctors"
          }
        >
          All doctors <ArrowUpRight size={17} />
        </Link>
      </div>
      <div className="specialties">
        {["", ...config.departments].map((name) => (
          <button
            className="link"
            key={name}
            aria-pressed={category === name}
            onClick={() => {
              if (category !== name) {
                filter(name);
                update(null);
              }
            }}
          >
            {name || "All specialties"}
          </button>
        ))}
      </div>
      <div className="schedule columns">
        <span>Specialist</span>
        <span>From</span>
        {dates.map((d) => (
          <span key={d}>
            {d === start ? "Today" : label(d, { weekday: "short" })} ·{" "}
            {d.slice(-2)}
          </span>
        ))}
      </div>
      {!rows || !start ? (
        <p role="status">Loading availability…</p>
      ) : rows.length ? (
        rows.map((d) => (
          <Schedule key={d._id + start} doctor={d} dates={dates} />
        ))
      ) : (
        <p>
          No specialists to show.{" "}
          <a className="action" href="/doctors">
            Check directory →
          </a>
        </p>
      )}
      <p className="boardNote">
        Bangladesh time (UTC+6) · Select a time to review the visit type and
        exact fee.
      </p>
    </section>
  );
}
