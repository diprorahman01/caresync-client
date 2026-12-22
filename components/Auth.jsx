"use client";
import { useState, useEffect, useRef } from "react";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";
export default function Auth({ register = false }) {
  const { config, login } = useApp(),
    [role, set] = useState("patient"),
    ref = useRef();
  const submit = (b) =>
    api("/auth/" + (register ? "register" : "login"), b)
      .then(login)
      .catch(fail);
  useEffect(() => {
    if (!config.google || register) return;
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onload = () => {
      if (!ref.current) return;
      const google = window.google.accounts.id;
      google.initialize({
        client_id: config.google,
        callback: ({ credential }) =>
          api("/auth/google", { credential }).then(login).catch(fail),
      });
      google.renderButton(ref.current, { theme: "outline", size: "large" });
    };
    document.head.append(s);
    return () => s.remove();
  }, [config.google]);
  return (
    <div className="panel narrow stack">
      <h2>{register ? "Create your account" : "Welcome back"}</h2>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          submit(Object.fromEntries(new FormData(e.currentTarget)));
        }}
      >
        {register && (
          <>
            <label>
              Full name
              <input name="name" required />
            </label>
            <label>
              Account type
              <select
                name="role"
                value={role}
                onChange={(e) => set(e.target.value)}
              >
                <option value="patient">Patient</option>
                <option value="operator">Doctor / clinic</option>
              </select>
            </label>
            <label>
              Profile image URL
              <input name="avatar" type="url" />
            </label>
            {role === "operator" && (
              <>
                <label>
                  Department
                  <select name="department" required>
                    {config.departments.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </label>
                {["clinic", "city", "license", "certificate"].map((k) => (
                  <label key={k}>
                    {k === "certificate"
                      ? "Certificate link (HTTPS, fictional only)"
                      : k}
                    <input
                      name={k}
                      type={k === "certificate" ? "url" : "text"}
                      required
                    />
                  </label>
                ))}
              </>
            )}
          </>
        )}
        <label>
          Email
          <input type="email" name="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" minLength={6} required />
        </label>
        {register && (
          <small>
            At least 6 characters, including uppercase and lowercase letters.
          </small>
        )}
        <button>{register ? "Register" : "Log in"}</button>
      </form>
      <div ref={ref} />
      <a className="action" href={register ? "/login" : "/register"}>
        {register ? "Already registered? Log in" : "Create an account →"}
      </a>
      {config.demo && !register && (
        <>
          <small>Local demo accounts</small>
          <div className="row flex">
            {["patient", "doctor", "admin"].map((n) => (
              <button
                className="soft"
                key={n}
                onClick={() =>
                  submit({ email: n + "@caresync.com", password: "Admin@1234" })
                }
              >
                {n}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
