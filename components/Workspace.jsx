"use client";
import { doctorPortrait } from "../lib/portraits.mjs";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Wallet,
  Heart,
  FileText,
  UserRound,
  Activity,
  CheckCheck,
  Clock,
  Users,
  Star,
  Hospital,
  MessageCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useApp } from "./Session";
const queue = ["queue", "Appointments", CalendarDays];
const menus = {
  patient: [
    queue,
    ["payments", "Payments", Wallet],
    ["notes", "Prescriptions", FileText],
    ["saved", "Saved doctors", Heart],
    ["/assistant", "AI assistant", Sparkles],
  ],
  operator: [
    ["schedule", "Schedule", Clock],
    ["queue", "Patient queue", Users],
    ["earnings", "Earnings", Wallet],
  ],
  admin: [
    ["accounts", "Accounts", Users],
    ["departments", "Departments", Hospital],
    ["queue", "Transactions", Wallet],
    ["tickets", "Support", MessageCircle],
  ],
};
export default function Workspace({ role, data, reload, View }) {
  const { user, refresh } = useApp(),
    [page, go] = useState("overview"),
    [busy, wait] = useState(false);
  const items = [
    ["overview", "Overview", LayoutDashboard],
    ...menus[role],
    ["/profile", "Profile", UserRound],
  ];
  useEffect(() => {
    const sync = () => {
      const key = location.hash.slice(1);
      go(
        menus[role].some(([id]) => key === id && !id.startsWith("/"))
          ? key
          : "overview",
      );
      window.scrollTo(0, 0);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [role]);
  const { visits: v = [], overview: o, stats: s } = data || {};
  const metrics = !data
    ? []
    : o
      ? [
          [Users, "Accounts", o.users.length],
          [Activity, "Active visits", o.summary[0]?.active || 0],
          [Wallet, "Revenue", "৳" + (o.summary[0]?.revenue || 0)],
          [MessageCircle, "Tickets", o.tickets.length],
        ]
      : s
        ? [
            [CalendarDays, "Appointments", s.appointments],
            [Wallet, "Revenue", "৳" + s.revenue],
            [Star, "Rating", s.rating?.toFixed(1) || "—"],
            [Clock, "Open slots", data.slots.length],
          ]
        : [
            [
              CalendarDays,
              "Confirmed",
              v.filter((a) => a.status === "Confirmed").length,
            ],
            [
              Clock,
              "Awaiting payment",
              v.filter((a) => a.status === "Pending").length,
            ],
            [
              CheckCheck,
              "Completed",
              v.filter((a) => a.status === "Completed").length,
            ],
            [
              Wallet,
              "Paid",
              "৳" +
                v.reduce(
                  (t, a) => t + (a.payment === "Paid" ? Number(a.fee) : 0),
                  0,
                ),
            ],
          ];
  return (
    <div className="workspace">
      <aside className="panel">
        <div className="row identity">
          {(user.avatar || user.role === "operator") ? (
            <img className="avatar" src={user.role === "operator" ? doctorPortrait(user) : user.avatar} alt="" />
          ) : (
            <span className="initial">{user.name[0]}</span>
          )}
          <div>
            <b>{user.name}</b>
            <small>{role === "operator" ? "Doctor" : role}</small>
          </div>
        </div>
        <div className="rail">
          {items.map(([key, title, Icon]) => (
            <a
              key={key}
              href={key.startsWith("/") ? key : "#" + key}
              aria-current={page === key ? "page" : undefined}
            >
              <Icon size={18} />
              {title}
            </a>
          ))}
        </div>
      </aside>
      <div className="workspaceBody">
        <div className="between flex">
          <div>
            <div className="overline">
              {role === "operator" ? "Doctor" : role} dashboard
            </div>
            <h2>
              {page === "overview"
                ? "Welcome, " + user.name.split(" ")[0]
                : items.find((i) => i[0] === page)?.[1]}
            </h2>
          </div>
          <button
            className="soft"
            disabled={busy}
            onClick={async () => {
              wait(true);
              try {
                await Promise.all([reload(), refresh()]);
              } finally {
                wait(false);
              }
            }}
          >
            <RefreshCw size={16} />
            {busy ? "Updating…" : "Refresh"}
          </button>
        </div>
        {page === "overview" && (
          <div className="metrics">
            {metrics.map(([Icon, label, value], i) => (
              <div className="panel" key={label}>
                <Icon className={"tone" + (i + 2)} size={22} />
                <strong>{value}</strong>
                <small>{label}</small>
              </div>
            ))}
          </div>
        )}
        {data ? (
          <View {...data} page={page} reload={reload} />
        ) : (
          <p>Loading dashboard…</p>
        )}
      </div>
    </div>
  );
}
