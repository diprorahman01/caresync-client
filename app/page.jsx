"use client";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import {
  Search,
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import Doctor from "../components/Doctor";
import Departments from "../components/Departments";
import Feedback from "../components/Feedback";
import Link from "next/link";
export default function Home() {
  const [docs, set] = useState(null);
  useEffect(() => {
    api("/doctors?limit=3")
      .then((x) => set(x.docs))
      .catch(() => set([]));
  }, []);
  return (
    <>
      <div className="hero">
        <div className="copy">
          <div className="kicker row">
            <ShieldCheck size={17} /> Verified specialist directory
          </div>
          <h1>
            Find the right doctor, <em>close to you.</em>
          </h1>
          <p>
            Choose a specialist, compare fees and book an online or in-person
            consultation across Bangladesh.
          </p>
          <form className="search" action="/doctors">
            <label>
              <Search size={20} />
              <input
                aria-label="Doctor or specialty"
                name="q"
                placeholder="Doctor or specialty"
              />
            </label>
            <label>
              <MapPin size={20} />
              <input aria-label="City" name="city" placeholder="City" />
            </label>
            <button>
              <Search size={18} />
              Search
            </button>
          </form>
        </div>
        <div className="heroPhoto">
          <img src="/1.jpg" alt="Doctor in a white coat" />
        </div>
        <div className="float row">
          <CalendarCheck />
          <div>
            Book on your schedule<small>Online or in person</small>
          </div>
        </div>
      </div>
      <section>
        <div className="between">
          <h2>Browse by department</h2>
          <Link href="/departments" className="action row">
            View clinics <ArrowRight size={17} />
          </Link>
        </div>
        <Departments />
      </section>
      <section>
        <div className="between">
          <h2>Featured specialists</h2>
          <Link href="/doctors" className="action row">
            See all <ArrowRight size={17} />
          </Link>
        </div>
        <div className="grid">
          {docs === null
            ? "Loading specialists…"
            : docs.length
              ? docs.map((d) => <Doctor key={d._id} d={d} />)
              : "No specialists available."}
        </div>
      </section>
      <section id="how">
        <h2>How CareSync works</h2>
        <div className="steps">
          {[
            "Find a doctor",
            "Choose a time",
            "Complete payment",
            "Attend your consultation",
          ].map((x, i) => (
            <div key={x}>
              <small>Step {i + 1}</small>
              <h3>{x}</h3>
            </div>
          ))}
        </div>
      </section>
      <Feedback />
    </>
  );
}
