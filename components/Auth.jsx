"use client";
import { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";
export default function Auth({ register = false }) {
  const { config, login } = useApp(),
    [role, set] = useState("patient"),
    ref = useRef(),
    [visible, toggle] = useState(false),
    [busy, wait] = useState(false),
    [blocked, block] = useState(false);
  const submit = (b) => {
    if (busy) return;
    wait(true);
    return api("/auth/" + (register ? "register" : "login"), b)
      .then(login)
      .catch(fail)
      .finally(() => wait(false));
  };
  useEffect(() => {
    if (!config.google || role !== "patient") return;
    block(false);
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.onerror = () => block(true);
    s.onload = () => {
      if (!ref.current) return;
      const google = window.google.accounts.id;
      google.initialize({
        client_id: config.google,
        callback: ({ credential }) =>
          api("/auth/google", { credential }).then(login).catch(fail),
      });
      ref.current.replaceChildren();
      google.renderButton(ref.current, {
        text: register ? "signup_with" : "signin_with",
        theme: "outline",
        size: "large",
      });
    };
    document.head.append(s);
    return () => s.remove();
  }, [config.google, role, register]);
  return (
    <div className="authShell">
      <div className="authVisual">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={18} />
            CareSync
          </div>
          <h2>Care on your schedule.</h2>
          <p>
            Book a visit, join a consultation and keep your notes in one place.
          </p>
        </div>
      </div>
      <div className="authPane stack">
        <div className="overline">
          {register ? "New to CareSync" : "Account access"}
        </div>
        <h2>{register ? "Create your account" : "Welcome back"}</h2>
        <p>
          {register
            ? "Choose your role and enter your details."
            : "Sign in to manage your appointments."}
        </p>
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
            <span className="secret">
              <input
                name="password"
                autoComplete={register ? "new-password" : "current-password"}
                type={visible ? "text" : "password"}
                minLength={6}
                required
              />
              <button
                type="button"
                className="icon"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => toggle(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
          {register && (
            <small>
              At least 6 characters, including uppercase and lowercase letters.
            </small>
          )}
          <button disabled={busy}>
            {busy ? "Please wait…" : register ? "Create account" : "Log in"}
          </button>
        </form>
        {role === "patient" && config.google && (
          <div className="google">
            <small>Or continue with Google</small>
            <div ref={ref} />
            {blocked && (
              <small>Google could not load. Check your connection.</small>
            )}
          </div>
        )}
        <a className="action" href={register ? "/login" : "/register"}>
          {register ? "Already registered? Log in" : "Create an account →"}
        </a>
        {config.demo && !register && (
          <>
            <small className="line">Try a demo account</small>
            <div className="row flex">
              {["patient", "doctor", "admin"].map((n) => (
                <button
                  className="soft"
                  disabled={busy}
                  key={n}
                  onClick={() =>
                    submit({
                      email: n + "@caresync.com",
                      password: "Admin@1234",
                    })
                  }
                >
                  {n}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
