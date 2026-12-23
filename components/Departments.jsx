"use client";
import { Hospital, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useApp } from "./Session";

const specialties = [
  "Cardiology",
  "Dermatology",
  "General Medicine",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
];
export default function Departments() {
  const { config } = useApp();
  return (
    <div className="departments">
      {config.departments.map((d) => {
        const index = specialties.indexOf(d);
        return (
          <Link
            href={"/doctors?department=" + encodeURIComponent(d)}
            key={d}
            data-art={index}
          >
            {index < 0 ? (
              <Hospital size={60} />
            ) : (
              <span
                className="specialArt"
                aria-hidden="true"
                style={{
                  backgroundPosition:
                    (index % 3) * 50 + "% " + (index >= 3 ? 100 : 0) + "%",
                }}
              />
            )}
            <strong>{d}</strong>
            <ArrowUpRight className="corner" size={20} aria-hidden="true" />
          </Link>
        );
      })}
    </div>
  );
}
