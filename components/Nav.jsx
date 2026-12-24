"use client";
import { doctorPortrait } from "../lib/portraits.mjs";
import Link from "next/link";
import {
  ArrowUpRight,
  Menu,
  Moon,
  Sun,
  Sparkles,
  ChevronDown,
  X,
} from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "./Session";
import { links } from "../lib/links";
export function Brand() {
  return (
    <Link href="/" className="brand">
      <img src="/mark.svg" alt="" width="52" height="52" />
      <span>
        Care<em>Sync</em>
      </span>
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
          {!user && (
            <Link
              href="/register"
              className="mobileRegister"
              onClick={() => set(false)}
            >
              Get started ↗
            </Link>
          )}
          {links.map(([url, title]) => (
            <Link
              onClick={() => set(false)}
              key={url}
              className={path === url ? "current" : ""}
              href={url}
            >
              {url === "/assistant" && <Sparkles size={15} />}
              {{
                "/doctors": "Find doctors",
                "/departments": "Clinics",
                "/assistant": "AI assistant",
                "/#how": "How it works",
              }[url] || title}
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
            <Moon className="moon" size={18} />
            <Sun className="sun" size={18} />
          </button>
          {user ? (
            <details
              key={path}
              onClick={(e) => {
                if (e.target.closest(".drop")) e.currentTarget.open = false;
              }}
            >
              <summary className="row">
                {(user.avatar || user.role === "operator") ? (
                  <img className="avatar" src={user.role === "operator" ? doctorPortrait(user) : user.avatar} alt="" />
                ) : (
                  <span className="initial">{user.name[0]}</span>
                )}
                <span className="navName">
                  {user.name.split(" ")[0]}
                  <small>{user.role}</small>
                </span>
                <ChevronDown size={15} />
              </summary>
              <div className="drop">
                <a href={"/dashboard/" + user.role + "#overview"}>Dashboard</a>
                <a href={"/dashboard/" + user.role + "#queue"}>
                  {user.role === "patient"
                    ? "My appointments"
                    : user.role === "admin"
                      ? "Transactions"
                      : "Schedule queue"}
                </a>
                <Link href="/profile">Profile settings</Link>
                <button onClick={logout}>Log out</button>
              </div>
            </details>
          ) : (
            <>
              <Link href="/login">Log in</Link>
              <Link className="btn" href="/register">
                Get started <ArrowUpRight size={17} />
              </Link>
            </>
          )}
          <button
            aria-expanded={open}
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
