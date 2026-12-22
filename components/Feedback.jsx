"use client";
import { useApp } from "./Session";
import { useState } from "react";
const reviews = [
  "I could check the fee before choosing my appointment.",
  "The clinic and video options made scheduling easy.",
  "I found my receipt and visit notes in one place.",
];
export default function Feedback() {
  const { config: c } = useApp(),
    [n, set] = useState(0);
  return (
    <section className="panel between flex">
      <div>
        <small>Directory overview</small>
        <h3>
          {c.doctors || 0} verified profiles · {c.departments.length}{" "}
          departments · {c.completed || 0} completed visits
        </h3>
      </div>
      <div>
        <small>Sample patient feedback</small>
        <p>“{reviews[n]}”</p>
        <button className="link" onClick={() => set((n + 1) % reviews.length)}>
          Next review →
        </button>
      </div>
    </section>
  );
}
