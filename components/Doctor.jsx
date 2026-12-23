"use client";
import { BadgeCheck, MapPin, Star, Heart, ArrowUpRight } from "lucide-react";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";
import Link from "next/link";
export default function Doctor({ d, choose }) {
  const { user, setUser } = useApp();
  return (
    <article className="doctor panel">
      <div className="row">
        <img className="portrait" src={d.avatar || "/6.jpg"} alt="" />
        <div>
          <small>{d.department}</small>
          <h3>
            {d.name} <BadgeCheck size={17} color="var(--accent)" />
          </h3>
          <span className="row">
            <Star size={15} fill="#efad33" color="#efad33" />
            {d.rating?.toFixed(1) || "New"}
          </span>
        </div>
        {user?.role === "patient" && (
          <button
            className="icon save"
            aria-label="Save specialist"
            onClick={() =>
              api("/saved/" + d._id, {})
                .then(setUser)
                .catch(fail)
            }
          >
            <Heart
              size={19}
              fill={user.saved?.includes(d._id) ? "currentColor" : "none"}
            />
          </button>
        )}
      </div>
      <p className="row">
        <MapPin size={16} />
        {d.clinic}, {d.city}
      </p>
      <div className="between line">
        <b>{d.fee ? "৳" + d.fee : "No slots"}</b>
        {choose ? (
          <button className="soft" onClick={() => choose(d)}>
            View slots
          </button>
        ) : (
          <Link className="row action" href={"/doctors?id=" + d._id}>
            View profile <ArrowUpRight size={16} />
          </Link>
        )}
      </div>
    </article>
  );
}
