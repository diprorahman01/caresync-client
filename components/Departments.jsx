"use client";
import { Hospital, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useApp } from "./Session";

const artwork = {
  "Cardiology": "cardiology",
  "Dermatology": "dermatology",
  "General Medicine": "general-medicine",
  "Neurology": "neurology",
  "Orthopedics": "orthopedics",
  "Pediatrics": "pediatrics",
};

export default function Departments() {
  const { config } = useApp();
  return (
    <div className="departments">
      {config.departments.map((d) => (
        <Link
          className="departmentCard"
          href={"/doctors?department=" + encodeURIComponent(d)}
          key={d}
        >
          <div className="departmentArtwork">
            {Object.hasOwn(artwork, d)
              ? <img src={"/specialties/" + artwork[d] + ".webp"} alt="" loading="lazy" />
              : <Hospital size={54} aria-hidden="true" />}
          </div>
          <div className="departmentLabel">
            <strong>{d}</strong>
            <ArrowUpRight size={18} aria-hidden="true" />
          </div>
        </Link>
      ))}
    </div>
  );
}
