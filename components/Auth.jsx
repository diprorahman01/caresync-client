
"use client";

import { useState, useEffect, useRef } from "react";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  UserRound,
  Stethoscope,
  Shield,
} from "lucide-react";

import { useApp, fail } from "./Session";
import { api } from "../lib/api";
import styles from "./auth.module.css";

const loginRoles = [
  {
    value: "patient",
    label: "Patient",
    description: "Personal healthcare",
    hint: "Access your appointments and healthcare services.",
    icon: UserRound,
  },
  {
    value: "operator",
    label: "Doctor",
    description: "Clinical workspace",
    hint: "Manage patients, appointments and consultations.",
    icon: Stethoscope,
  },
  {
    value: "admin",
    label: "Admin",
    description: "Platform management",
    hint: "Secure access for authorized administrators.",
    icon: Shield,
  },
];

export default function Auth({ register = false }) {
  const { config, login } = useApp();

  const [role, setRole] = useState("patient");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const googleRef = useRef(null);
  const [avatar, setAvatar] = useState("");
  const [photo, setPhoto] = useState("");
  const [readingPhoto, setReadingPhoto] = useState(false);
  const photoInput = useRef(null);
  const selectPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhoto("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      event.target.value = "";
      return fail(new Error("Choose a JPG, PNG or WebP image up to 2 MB."));
    }
    setReadingPhoto(true);
    try {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Unable to read photo"));
        reader.readAsDataURL(file);
      });
      setPhoto(data);
    } catch (error) { fail(error); } finally { setReadingPhoto(false); }
  };

  const selectedRole =
    loginRoles.find((item) => item.value === role) ||
    loginRoles[0];

  const submit = async (body, expectedRole = role) => {
    if (busy) return;

    setBusy(true);

    try {
      const result = await api(
        "/auth/" + (register ? "register" : "login"),
        body
      );

      if (
        !register &&
        result.user?.role !== expectedRole
      ) {
        throw new Error(
          "This account does not match the selected account type."
        );
      }

      login(result);
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!config.google || role !== "patient") return;

    let cancelled = false;

    setBlocked(false);

    const initializeGoogle = () => {
      if (
        cancelled ||
        !googleRef.current ||
        !window.google?.accounts?.id
      ) {
        return;
      }

      const google = window.google.accounts.id;

      google.initialize({
        client_id: config.google,

        callback: async ({ credential }) => {
          if (cancelled) return;

          try {
            const result = await api("/auth/google", {
              credential,
            });

            if (result.user?.role !== "patient") {
              throw new Error(
                "Google sign-in is available for patient accounts only."
              );
            }

            if (!cancelled) {
              login(result);
            }
          } catch (error) {
            fail(error);
          }
        },
      });

      googleRef.current.replaceChildren();

      google.renderButton(googleRef.current, {
        text: register ? "signup_with" : "signin_with",
        theme: "outline",
        size: "large",
      });
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();

      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement("script");

    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    script.onload = initializeGoogle;

    script.onerror = () => {
      if (!cancelled) {
        setBlocked(true);
      }
    };

    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.remove();
    };
  }, [config.google, role, register]);

  return (
    <div className="authShell">
      {/* Existing CareSync visual section */}

      <div className="authVisual">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={18} />
            CareSync
          </div>

          <h2>Care on your schedule.</h2>

          <p>
            Book a visit, join a consultation and keep
            your notes in one place.
          </p>
        </div>
      </div>

      {/* Authentication section */}

      <div className="authPane stack">
        <div className="overline">
          {register
            ? "New to CareSync"
            : "Secure account access"}
        </div>

        <h2>
          {register
            ? "Create your account"
            : "Welcome back"}
        </h2>

        <p>
          {register
            ? "Choose your role and enter your details."
            : "Sign in to your CareSync workspace."}
        </p>

        {/* Patient, Doctor and Admin selection */}

        {!register && (
          <div className={styles.roleSection}>
            <span className={styles.roleHeading}>
              SELECT YOUR ACCOUNT TYPE
            </span>

            <div
              className={styles.roleGrid}
              role="group"
              aria-label="Account type"
            >
              {loginRoles.map((item) => {
                const Icon = item.icon;
                const active = role === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    disabled={busy}
                    aria-pressed={active}
                    onClick={() => setRole(item.value)}
                    className={`${styles.roleCard} ${
                      active ? styles.active : ""
                    }`}
                  >
                    <div className={styles.roleIcon}>
                      <Icon
                        size={25}
                        strokeWidth={1.8}
                      />
                    </div>

                    <strong>{item.label}</strong>

                    <small>{item.description}</small>

                    {active && (
                      <span
                        className={styles.activeDot}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className={styles.roleHint}>
              <ShieldCheck size={15} />

              <span>{selectedRole.hint}</span>
            </div>
          </div>
        )}

        {/* Login and registration form */}

        <form
          className="stack"
          onSubmit={(event) => {
            event.preventDefault();

            const formData = Object.fromEntries(
              new FormData(event.currentTarget)
            );

            if (register && photo) formData.image = photo.split(",")[1];
            if (register && !photo && avatar.trim()) {
              try {
                const url = new URL(avatar.trim());
                if (url.protocol !== "https:" || url.username || url.password) throw Error();
                formData.avatar = avatar.trim();
              } catch {
                return fail(new Error("Enter a public HTTPS image URL without login details."));
              }
            }
            if (!readingPhoto) submit(formData);
          }}
        >
          {/* Registration fields */}

          {register && (
            <>
              <label>
                Full name

                <input
                  name="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </label>

              <label>
                Account type

                <select
                  name="role"
                  value={role}
                  onChange={(event) =>
                    setRole(event.target.value)
                  }
                >
                  <option value="patient">
                    Patient
                  </option>

                  <option value="operator">
                    Doctor / clinic
                  </option>
                </select>
              </label>

              <div className="stack">
                <label>
                  Profile image URL (optional)
                  <input
                    type="url"
                    name="avatar"
                    placeholder="https://example.com/photo.jpg"
                    autoComplete="off"
                    maxLength={500}
                    value={avatar}
                    disabled={busy || readingPhoto || Boolean(photo)}
                    onChange={(e) => setAvatar(e.target.value)}
                  />
                </label>
                <small>Use a public HTTPS image link or upload a file. Clear your selection to switch.</small>
                <label>
                  Upload a profile photo (optional)
                  <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={selectPhoto} disabled={busy || readingPhoto || Boolean(avatar.trim())} />
                </label>
                <small>JPG, PNG or WebP · Maximum 2 MB · Use a fictional profile photo only.</small>
                {photo && <div className="row flex">
                  <img src={photo} alt="Profile preview" width={80} height={80} style={{borderRadius:"50%",objectFit:"cover"}} />
                  <button type="button" className="soft" disabled={busy} onClick={() => {setPhoto(""); if(photoInput.current) photoInput.current.value="";}}>Remove photo</button>
                </div>}
              </div>

              {/* Doctor registration fields */}

              {role === "operator" && (
                <>
                  <label>
                    Department

                    <select
                      name="department"
                      required
                    >
                      {(config.departments || []).map(
                        (department) => (
                          <option key={department}>
                            {department}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  {[
                    "clinic",
                    "city",
                    "license",
                    "certificate",
                  ].map((field) => (
                    <label key={field}>
                      {field === "certificate"
                        ? "Certificate link (HTTPS, fictional only)"
                        : field.charAt(0).toUpperCase() +
                          field.slice(1)}

                      <input
                        name={field}
                        type={
                          field === "certificate"
                            ? "url"
                            : "text"
                        }
                        required
                      />
                    </label>
                  ))}
                </>
              )}
            </>
          )}

          {/* Email */}

          <label>
            Email address

            <input
              type="email"
              name="email"
              placeholder="Enter your email address"
              autoComplete="email"
              required
            />
          </label>

          {/* Password */}

          <label>
            Password

            <span className="secret">
              <input
                name="password"
                placeholder="Enter your password"
                autoComplete={
                  register
                    ? "new-password"
                    : "current-password"
                }
                type={visible ? "text" : "password"}
                minLength={6}
                required
              />

              <button
                type="button"
                className="icon"
                aria-label={
                  visible
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setVisible((previous) => !previous)
                }
              >
                {visible ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </span>
          </label>

          {register && (
            <small>
              At least 6 characters, including
              uppercase and lowercase letters.
            </small>
          )}

          {/* Submit button */}

          <button
            type="submit"
            disabled={busy || readingPhoto}
            className={styles.submitButton}
          >
            {busy && (
              <span className={styles.spinner} />
            )}

            {busy
              ? "Authenticating..."
              : register
              ? "Create account"
              : `Sign in as ${selectedRole.label}`}
          </button>
        </form>

        {/* Google authentication: Patient only */}

        {role === "patient" && config.google && (
          <div className="google">
            <div className={styles.separator}>
              <span>Or continue with Google</span>
            </div>

            <div ref={googleRef} />

            {blocked && (
              <small>
                Google could not load. Check your
                connection.
              </small>
            )}
          </div>
        )}

        {/* Registration and login navigation */}

        {(register || role !== "admin") && (
          <a
            className="action"
            href={register ? "/login" : "/register"}
          >
            {register
              ? "Already registered? Log in"
              : "Create an account →"}
          </a>
        )}

        {/* Administrator security notice */}

        {!register && role === "admin" && (
          <div className={styles.adminNotice}>
            <ShieldCheck size={19} />

            <div>
              <strong>
                Restricted administrator access
              </strong>

              <small>
                Only authorized administrators can
                access this workspace.
              </small>
            </div>
          </div>
        )}

        {/* Demo accounts: Local demo mode only */}

        {config.demo && !register && (
          <>
            <small className="line">
              Try a demo account
            </small>

            <div className="row flex">
              {loginRoles.map((item) => (
                <button
                  type="button"
                  className="soft"
                  disabled={busy}
                  key={item.value}
                  onClick={() => {
                    setRole(item.value);

                    submit(
                      {
                        email:
                          (item.value === "operator"
                            ? "doctor"
                            : item.value) +
                          "@caresync.com",
                        password: "Admin@1234",
                      },
                      item.value
                    );
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Security footer */}

        <div className={styles.securityFooter}>
          <ShieldCheck size={14} />

          <span>
            Secure authentication · Role-based access
          </span>
        </div>
      </div>
    </div>
  );
}
