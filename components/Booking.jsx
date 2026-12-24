"use client";
import { doctorPortrait } from "../lib/portraits.mjs";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
export default function Booking({ doc, close, initialSlot }) {
  const { user } = useApp(),
    [slots, set] = useState(null),
    [slot, pick] = useState(""),
    router = useRouter();
  useEffect(() => {
    api("/doctors/" + doc._id)
      .then((times) => {
        set(times);
        if (times.some((t) => t._id === initialSlot)) pick(initialSlot);
        else if (initialSlot)
          toast.info("That time is no longer available. Choose another time.");
      })
      .catch((e) => {
        set([]);
        fail(e);
      });
  }, [doc, initialSlot]);
  async function book(e) {
    e.preventDefault();
    if (!user) {
      sessionStorage.returnTo =
        "/doctors?" + new URLSearchParams({ id: doc._id, slot });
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
    <form className="panel stack booking" onSubmit={book}>
      <div className="between">
        <div className="row">
          <img className="portrait" src={doctorPortrait(doc)} alt="" />
          <div>
            <small>{doc.department}</small>
            <h2>{doc.name}</h2>
          </div>
        </div>
        <button type="button" className="link" onClick={close}>
          Close ×
        </button>
      </div>
      <div>
        {doc.department} · {doc.clinic} · {doc.city} · {doc.license}
      </div>
      <p>{doc.bio}</p>
      <b>Choose a time · Bangladesh (UTC+6)</b>
      <div className="grid">
        {slots === null
          ? "Loading times…"
          : slots.length
            ? slots.map((s) => (
                <button
                  type="button"
                  aria-pressed={slot === s._id}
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
        What would you like to discuss? Use fictional details only.
        <textarea name="symptoms" maxLength={1500} />
      </label>
      <button disabled={!slot || (!!user && user.role !== "patient")}>
        {user?.role === "patient"
          ? "Reserve and continue to payment"
          : user
            ? "Patient account required"
            : "Sign in to reserve"}
      </button>
    </form>
  );
}
