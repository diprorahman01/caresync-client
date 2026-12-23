"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
export default function Agenda({ visits }) {
  const [week, set] = useState(0),
    [selected, pick] = useState("");
  const start = new Date(Date.now() + 21600000);
  start.setUTCHours(0, 0, 0, 0);
  const day = (i) => new Date(+start + (i + week * 7) * 86400000);
  const label = (date, options) =>
    date.toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
  const active = visits
    .filter((a) => ["Confirmed", "Pending", "In-Progress"].includes(a.status))
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
  const next = selected
    ? active.find((a) => a.date === selected)
    : active.find(
        (a) =>
          a.date >= day(0).toISOString().slice(0, 10) &&
          a.date <= day(6).toISOString().slice(0, 10),
      );
  return (
    <div className="panel agenda">
      <div className="between">
        <b className="row">
          <CalendarDays size={17} />
          {label(day(0), { day: "numeric", month: "short" })} –{" "}
          {label(day(6), { day: "numeric", month: "short", year: "numeric" })}
        </b>
        <div>
          <button
            className="icon"
            aria-label="Previous week"
            onClick={() => {
              set(week - 1);
              pick("");
            }}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="icon"
            aria-label="Next week"
            onClick={() => {
              set(week + 1);
              pick("");
            }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="week">
        {Array.from({ length: 7 }, (_, i) => {
          const d = day(i),
            iso = d.toISOString().slice(0, 10),
            count = active.filter((a) => a.date === iso).length;
          return (
            <button
              key={iso}
              aria-label={iso + " · " + count + " visits"}
              className={count ? "marked" : ""}
              aria-pressed={selected === iso}
              onClick={() => pick(selected === iso ? "" : iso)}
            >
              <span>{label(d, { weekday: "short" })}</span>
              {d.getUTCDate()}
            </button>
          );
        })}
      </div>
      <div className="between flex" aria-live="polite">
        {next ? (
          <>
            <span>
              <strong>{next.doctorName}</strong> · {next.start} · {next.status}
            </span>
            <a className="action" href="#queue">
              See visits →
            </a>
          </>
        ) : (
          <small>
            {selected
              ? "No active appointments on this date."
              : "No active appointments this week."}
          </small>
        )}
      </div>
    </div>
  );
}
