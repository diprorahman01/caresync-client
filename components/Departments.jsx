"use client";
import {
  HeartPulse,
  Layers,
  Stethoscope,
  Brain,
  Bone,
  Baby,
  Hospital,
  ArrowUpRight,
} from "lucide-react";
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
        const Icon =
          [HeartPulse, Layers, Stethoscope, Brain, Bone, Baby][index] ||
          Hospital;
        return (
          <Link
            href={"/doctors?department=" + encodeURIComponent(d)}
            key={d}
            data-art={index}
          >
            <Icon size={35} strokeWidth={1.65} aria-hidden="true" />
            <strong>{d}</strong>
            <ArrowUpRight className="corner" size={20} aria-hidden="true" />
          </Link>
        );
      })}
    </div>
  );
}
