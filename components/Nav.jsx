"use client";
import Link from "next/link";
import { HeartPulse, Menu, Moon, ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "./Session";
export const links = [
  ["/", "Home"],
  ["/doctors", "Find Specialists"],
  ["/departments", "Clinics & Departments"],
  ["/#how", "How It Works"],
  ["/assistant", "AI Health Assistant"],
];
export function Brand() {
  return (
    <Link href="/" className="brand">
      <HeartPulse size={31} strokeWidth={2.5} />
      CareSync
    </Link>
  );
}
export function Nav() {
  const { user, logout } = useApp(),
    [open, set] = useState(false),
    path = usePathname();
  return (
    <header>
      <div className="wrap bar">
        <Brand />
        <nav className={open ? "open" : ""}>
          {links.map(([url, title]) => (
            <Link
              onClick={() => set(false)}
              key={url}
              className={path === url ? "current" : ""}
              href={url}
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="row">
          <button
            aria-label="Toggle theme"
            className="icon"
            onClick={() => {
              const e = document.documentElement;
              e.dataset.theme = localStorage.theme =
                e.dataset.theme === "dark" ? "light" : "dark";
            }}
          >
            <Moon size={18} />
          </button>
          {user ? (
            <details key={path}>
              <summary className="row">
                {user.avatar ? (
                  <img className="avatar" src={user.avatar} alt="" />
                ) : null}
                <span>
                  {user.name.split(" ")[0]}
                  <small>{user.role}</small>
                </span>
                <ChevronDown size={15} />
              </summary>
              <div className="drop">
                <Link href={"/dashboard/" + user.role}>Dashboard</Link>
                <a href={"/dashboard/" + user.role + "#queue"}>
                  {user.role === "patient"
                    ? "My appointments"
                    : "Schedule queue"}
                </a>
                <Link href="/profile">Profile settings</Link>
                <button onClick={logout}>Log out</button>
              </div>
            </details>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link className="btn" href="/register">
                Register
              </Link>
            </>
          )}
          <button
            aria-label="Toggle menu"
            className="icon menu"
            onClick={() => set(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
