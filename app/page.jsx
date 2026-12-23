"use client";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useApp } from "../components/Session";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  MapPin,
  CalendarDays,
  Video,
  Sparkles,
  Stethoscope,
  CreditCard,
  Plus,
} from "lucide-react";
import Doctor from "../components/Doctor";
import Departments from "../components/Departments";
import Feedback from "../components/Feedback";
import Link from "next/link";
const steps = [
  [Stethoscope, "Find a specialist", "Compare doctors, fees and clinics."],
  [CalendarDays, "Choose a slot", "Choose a date and time in Bangladesh."],
  [CreditCard, "Confirm your visit", "Use a sandbox payment method."],
  [Video, "Meet your doctor", "Join online or visit the clinic."],
];
const questions = [
  [
    "Can I book a video consultation?",
    "Choose an Online slot. After payment, open My appointments and select Join video visit.",
  ],
  [
    "How do I change payment methods?",
    "Close an open Stripe checkout or cancel on the SSLCommerz page. Once the cancellation is verified, choose another method.",
  ],
  [
    "Where can I find my receipt?",
    "Go to Payments in the patient dashboard. Each paid visit has a PDF receipt.",
  ],
  [
    "Can I use CareSync for real care?",
    "This academic demo uses fictional doctors and test payments. Only enter sample information. For emergencies, contact local emergency services.",
  ],
];
function Heading({ title, href, label }) {
  return (
    <div className="between">
      <h2>
        {title.split(" ")[0]} <em>{title.split(" ").slice(1).join(" ")}</em>
      </h2>
      <Link className="action row" href={href}>
        {label}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
export default function Home() {
  const { config: c } = useApp(),
    [docs, set] = useState(null);
  useEffect(() => {
    api("/doctors?limit=3")
      .then((x) => set(x.docs))
      .catch(() => set([]));
  }, []);
  return (
    <>
      <div className="aurora">
        <img
          className="heroArt"
          src="/holo-heart.webp"
          fetchPriority="high"
          alt=""
        />
        <div className="intro">
          <div className="eyebrow">
            <i /> Online & in-clinic visits
          </div>
          <h1>
            Your health,
            <br />
            <em>in sync.</em>
          </h1>
          <p>Find a specialist and book your next visit in Bangladesh.</p>
          <form className="finder" action="/doctors">
            <label>
              <Search size={20} />
              <input
                aria-label="Doctor or specialty"
                placeholder="Doctor or specialty"
                name="q"
              />
            </label>
            <label>
              <MapPin size={19} />
              <input
                name="city"
                aria-label="City"
                placeholder="City"
                list="cities"
              />
            </label>
            <button>
              Search <ArrowRight size={17} />
            </button>
            <datalist id="cities">
              {[
                "Dhaka",
                "Chattogram",
                "Sylhet",
                "Khulna",
                "Rajshahi",
                "Barishal",
                "Rangpur",
                "Mymensingh",
              ].map((city) => (
                <option key={city} value={city} />
              ))}
            </datalist>
          </form>
          <div className="popular row flex">
            <span>Popular</span>
            {["Cardiology", "Dermatology", "Pediatrics"].map((d) => (
              <Link key={d} href={"/doctors?department=" + d}>
                {d}
              </Link>
            ))}
          </div>
        </div>
        {docs?.[0] && (
          <Link
            className="glass featuredDoc"
            href={"/doctors?id=" + encodeURIComponent(docs[0]._id)}
          >
            <img src={docs[0].avatar || "/6.jpg"} alt="" />
            <span>
              {docs[0].name}
              <small>{docs[0].department}</small>
              <b>{docs[0].fee ? "View slots" : "View profile"}</b>
            </span>
            <ArrowRight />
          </Link>
        )}
      </div>
      <section>
        <Heading
          title="Explore specialties"
          href="/departments"
          label="View all"
        />
        <Departments />
      </section>
      <section>
        <Heading
          title="Featured specialists"
          href="/doctors"
          label="View all"
        />
        <div className="grid">
          {docs === null ? (
            [0, 1, 2].map((i) => (
              <div key={i} className="loading panel" aria-label="Loading" />
            ))
          ) : docs.length ? (
            docs.map((d) => <Doctor key={d._id} d={d} />)
          ) : (
            <p>
              No specialists to show. Check your connection or try again later.
            </p>
          )}
        </div>
      </section>
      <section className="aiBanner">
        <div className="orb">
          <Sparkles />
        </div>
        <div>
          <small>AI HEALTH ASSISTANT</small>
          <h2>Unsure where to start?</h2>
          <p>Explore which department to visit with a sample question.</p>
        </div>
        <Link className="btn" href="/assistant">
          Ask the assistant <ArrowUpRight size={18} />
        </Link>
      </section>
      <section id="how">
        <small className="overline">03 / Booking guide</small>
        <h2>How CareSync works</h2>
        <div className="steps">
          {steps.map(([Icon, title, desc], i) => (
            <div key={title}>
              <div className="between">
                <Icon color="var(--accent)" />
                <small>0{i + 1}</small>
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="facts">
        {[
          [c.doctors, "Specialist profiles"],
          [c.departments.length, "Departments"],
          [c.completed, "Completed visits"],
        ].map(([n, title]) => (
          <div key={title}>
            <b>{n ?? "—"}</b>
            {title}
          </div>
        ))}
      </section>
      <section className="split">
        <Feedback />
        <div className="faq">
          <h2>Common questions</h2>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary className="between">
                {q} <Plus size={18} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
