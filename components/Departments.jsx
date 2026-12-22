"use client";
import {
  HeartPulse,
  Brain,
  Baby,
  Hand,
  Stethoscope,
  Bone,
  Hospital,
} from "lucide-react";
import Link from "next/link";
import { useApp } from "./Session";
const icons = {
  Cardiology: HeartPulse,
  Neurology: Brain,
  Pediatrics: Baby,
  Dermatology: Hand,
  Orthopedics: Bone,
  "General Medicine": Stethoscope,
};
export default function Departments() {
  const { config } = useApp();
  return (
    <div className="departments">
      {config.departments.map((d, i) => {
        const Icon = icons[d] || Hospital;
        return (
          <Link href={"/doctors?department=" + encodeURIComponent(d)} key={d}>
            <span className={"circle tone" + (i % 3)}>
              <Icon size={26} />
            </span>
            {d}
          </Link>
        );
      })}
    </div>
  );
}
