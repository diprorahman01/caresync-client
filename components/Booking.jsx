"use client";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
export default function Booking({ doc, close }) {
  const { user } = useApp(),
    [slots, set] = useState(null),
    [slot, pick] = useState(""),
    router = useRouter();
  useEffect(() => {
    api("/doctors/" + doc._id)
      .then(set)
      .catch(fail);
  }, [doc]);
  async function book(e) {
    e.preventDefault();
    if (!user) {
      sessionStorage.returnTo = "/doctors?id=" + doc._id;
      return router.push("/login");
    }
    try {
      await api("/appointments", {
        doctor: doc._id,
        slot,
        symptoms: e.currentTarget.symptoms.value,
      });
      toast.success("Reserved. Complete payment to confirm.");
      router.push("/dashboard/patient");
    } catch (e) {
      fail(e);
    }
  }
  return (
    <form className="panel stack" onSubmit={book}>
      <div className="between">
        <h2>{doc.name}</h2>
        <button type="button" className="link" onClick={close}>
          Close ×
        </button>
      </div>
      <div>
        {doc.department} · {doc.clinic} · {doc.city} · {doc.license}
      </div>
      <p>{doc.bio}</p>
      <b>Available appointments · Dhaka time</b>
      <div className="grid">
        {slots === null
          ? "Loading times…"
          : slots.length
            ? slots.map((s) => (
                <button
                  type="button"
                  className={slot === s._id ? "" : "soft"}
                  key={s._id}
                  onClick={() => pick(s._id)}
                >
                  {s.date} · {s.start}–{s.end} · {s.mode} · ৳{s.fee}
                </button>
              ))
            : "No appointments available."}
      </div>
      <label>
        Visit reason / relevant history (fictional examples only)
        <textarea name="symptoms" maxLength={1500} />
      </label>
      <button disabled={!slot || (!!user && user.role !== "patient")}>
        {user?.role === "patient"
          ? "Reserve appointment"
          : user
            ? "Patient account required"
            : "Sign in to reserve"}
      </button>
    </form>
  );
}
