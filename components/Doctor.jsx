"use client";
import { BadgeCheck, MapPin, Star, Heart, ArrowUpRight } from "lucide-react";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";
import { doctorPortrait } from "../lib/portraits.mjs";
import Link from "next/link";

export default function Doctor({ d, choose }) {
  const { user, setUser } = useApp();
  const saved = !!user?.saved?.includes(d._id);
  return (
    <article className="doctor panel doctorCard">
      <div className="doctorPhoto">
        <img className="portrait" src={doctorPortrait(d)} alt="" loading="lazy" />
        {user?.role === "patient" && (
          <button
            className="icon photoSave"
            aria-label={(saved ? "Remove saved specialist " : "Save specialist ") + d.name}
            aria-pressed={saved}
            onClick={() => api("/saved/" + d._id, {}).then(setUser).catch(fail)}
          >
            <Heart size={18} fill={saved ? "currentColor" : "none"} />
          </button>
        )}
      </div>
      <div className="doctorInfo">
        <div className="doctorIdentity">
          <small>{d.department}</small>
          <h3>{d.name} <BadgeCheck size={17} color="var(--accent)" aria-label="Verified" /></h3>
          <span className="doctorRating">
            <Star size={15} fill="#efad33" color="#efad33" />
            {d.rating?.toFixed(1) || "New"}
          </span>
        </div>
        <p className="doctorPlace">
          <MapPin size={16} />
          <span>{d.clinic}<small>{d.city}</small></span>
        </p>
        <div className="between line doctorFee">
          <b>{d.fee ? "৳" + d.fee : "No slots"}</b>
          {choose ? (
            <button className="soft" onClick={() => choose(d)}>View slots</button>
          ) : (
            <Link className="row action" href={"/doctors?id=" + d._id}>
              View slots <ArrowUpRight size={15} />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
