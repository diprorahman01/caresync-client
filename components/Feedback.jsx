"use client";
import { useState } from "react";
import { Quote, ArrowLeft, ArrowRight } from "lucide-react";
const reviews = [
  "I could check the fee before choosing my appointment.",
  "The clinic and video options made scheduling easy.",
  "I found my receipt and visit notes in one place.",
];
export default function Feedback() {
  const [n, set] = useState(0);
  return (
    <div className="panel quote">
      <Quote />
      <small>Sample patient feedback</small>
      <h2 aria-live="polite">“{reviews[n]}”</h2>
      <div className="row">
        <button
          className="soft"
          aria-label="Previous review"
          onClick={() => set((n + 2) % 3)}
        >
          <ArrowLeft size={17} />
        </button>
        {n + 1} / 3
        <button
          className="soft"
          aria-label="Next review"
          onClick={() => set((n + 1) % 3)}
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
