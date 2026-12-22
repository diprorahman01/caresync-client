"use client";

import { useState, useEffect, useRef } from "react";
import Script from "next/script";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useApp, fail } from "./Session";
import { api } from "../lib/api";

export default function Auth({ register = false }) {
  const { config, login } = useApp();

  const [role, setRole] = useState("patient");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [googleError, setGoogleError] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const googleButtonRef = useRef(null);
  const loginRef = useRef(login);

  const googleClientId = config?.google?.trim() || "";

  const showGoogleButton =
    !register || role === "patient";

  useEffect(() => {
    loginRef.current = login;
  }, [login]);

  // Email and password authentication
  async function submit(data) {
    if (loading) return;

    if (register) {
      const password = data.password || "";

      if (password.length < 6) {
        toast.error(
          "Password must contain at least 6 characters."
        );
        return;
      }

      if (!/[A-Z]/.test(password)) {
        toast.error(
          "Password must contain at least one uppercase letter."
        );
        return;
      }

      if (!/[a-z]/.test(password)) {
        toast.error(
          "Password must contain at least one lowercase letter."
        );
        return;
      }
    }

    try {
      setLoading(true);

      const endpoint = register
        ? "/auth/register"
        : "/auth/login";

      const response = await api(endpoint, data);

      login(response);
    } catch (error) {
      fail(error);
    } finally {
      setLoading(false);
    }
  }

  // Google authentication
  useEffect(() => {
    if (
      !googleReady ||
      !googleClientId ||
      !showGoogleButton ||
      !googleButtonRef.current
    ) {
      return;
    }

    const google = window.google?.accounts?.id;

    if (!google) {
      setGoogleError(true);
      return;
    }

    const container = googleButtonRef.current;

    async function handleGoogleResponse(response) {
      if (!response?.credential) {
        toast.error("Google authentication failed.");
        return;
      }

      try {
        setGoogleLoading(true);

        const result = await api("/auth/google", {
          credential: response.credential,
        });

        loginRef.current(result);
      } catch (error) {
        fail(error);
      } finally {
        setGoogleLoading(false);
      }
    }

    try {
      setGoogleError(false);

      google.initialize({
        client_id: googleClientId,
        callback: handleGoogleResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
        ux_mode: "popup",
      });

      container.replaceChildren();

      const buttonWidth = Math.min(
        400,
        Math.floor(container.clientWidth || 300)
      );

      google.renderButton(container, {
        type: "standard",
        theme: "outline",
        size: "large",
        shape: "rectangular",
        text: register ? "signup_with" : "signin_with",
        logo_alignment: "left",
        width: buttonWidth,
      });
    } catch (error) {
      console.error("Google initialization failed.");
      setGoogleError(true);
    }

    return () => {
      container.replaceChildren();
    };
  }, [
    googleReady,
    googleClientId,
    register,
    showGoogleButton,
  ]);

  // Form submission
  function handleSubmit(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const data = Object.fromEntries(formData);

    submit(data);
  }

  // Demo account login
  function handleDemoLogin(account) {
    submit({
      email: `${account}@caresync.com`,
      password: "Admin@1234",
    });
  }

  return (
    <>
      {/* Google Identity Services */}

      {googleClientId && showGoogleButton && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={() => {
            setGoogleReady(true);
            setGoogleError(false);
          }}
          onError={() => {
            setGoogleError(true);
            toast.error("Unable to load Google Sign-In.");
          }}
        />
      )}

      <div className="panel narrow stack">
        {/* Authentication heading */}

        <div
          style={{
            textAlign: "center",
            marginBottom: "8px",
          }}
        >
          <h2
            style={{
              marginBottom: "8px",
            }}
          >
            {register
              ? "Create your account"
              : "Welcome back"}
          </h2>

          <p
            style={{
              fontSize: "14px",
              margin: 0,
            }}
          >
            {register
              ? "Join CareSync and manage your healthcare journey."
              : "Sign in to manage your appointments and account."}
          </p>
        </div>

        {/* Email and password form */}

        <form className="stack" onSubmit={handleSubmit}>
          {register && (
            <>
              {/* Full name */}

              <label>
                Full name

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </label>

              {/* Account type */}

              <label>
                Account type

                <select
                  name="role"
                  value={role}
                  onChange={(event) =>
                    setRole(event.target.value)
                  }
                  required
                >
                  <option value="patient">
                    Patient
                  </option>

                  <option value="operator">
                    Doctor / Clinic
                  </option>
                </select>
              </label>

              {/* Profile image */}

              <label>
                Profile image URL

                <input
                  name="avatar"
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                />
              </label>

              {/* Doctor registration fields */}

              {role === "operator" && (
                <>
                  <div
                    style={{
                      padding: "14px",
                      background: "var(--faint)",
                      borderRadius: "10px",
                    }}
                  >
                    <strong>
                      Professional information
                    </strong>

                    <p
                      style={{
                        fontSize: "13px",
                        marginBottom: 0,
                      }}
                    >
                      Your professional details will be
                      reviewed by an administrator before
                      your profile becomes publicly
                      available.
                    </p>
                  </div>

                  <label>
                    Medical department

                    <select
                      name="department"
                      required
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Select department
                      </option>

                      {config?.departments?.map(
                        (department) => (
                          <option
                            key={department}
                            value={department}
                          >
                            {department}
                          </option>
                        )
                      )}
                    </select>
                  </label>

                  <label>
                    Clinic / Hospital name

                    <input
                      type="text"
                      name="clinic"
                      placeholder="Enter clinic or hospital name"
                      required
                    />
                  </label>

                  <label>
                    City

                    <input
                      type="text"
                      name="city"
                      placeholder="Enter your city"
                      required
                    />
                  </label>

                  <label>
                    Medical registration number

                    <input
                      type="text"
                      name="license"
                      placeholder="Enter registration number"
                      required
                    />
                  </label>

                  <label>
                    Certificate URL

                    <input
                      type="url"
                      name="certificate"
                      placeholder="https://example.com/certificate.pdf"
                      required
                    />
                  </label>

                  <small>
                    Use fictional credentials for this
                    academic demonstration.
                  </small>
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

            <div
              style={{
                position: "relative",
                width: "100%",
              }}
            >
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                minLength={6}
                autoComplete={
                  register
                    ? "new-password"
                    : "current-password"
                }
                style={{
                  paddingRight: "45px",
                }}
                required
              />

              <button
                type="button"
                className="icon"
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                style={{
                  position: "absolute",
                  right: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </label>

          {/* Password requirements */}

          {register && (
            <small>
              Minimum 6 characters, including at least
              one uppercase and one lowercase letter.
            </small>
          )}

          {/* Submit button */}

          <button
            type="submit"
            disabled={loading || googleLoading}
            style={{
              width: "100%",
              minHeight: "46px",
            }}
          >
            {loading && (
              <Loader2
                size={18}
                className="auth-spinner"
              />
            )}

            {loading
              ? register
                ? "Creating account..."
                : "Signing in..."
              : register
                ? "Create account"
                : "Log in"}
          </button>
        </form>

        {/* Google Sign In and Sign Up */}

        {showGoogleButton && (
          <>
            {/* Divider */}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                margin: "6px 0",
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: "1px",
                  background: "var(--edge)",
                }}
              />

              <span
                style={{
                  fontSize: "13px",
                  color: "var(--muted)",
                }}
              >
                Or continue with
              </span>

              <div
                style={{
                  flex: 1,
                  height: "1px",
                  background: "var(--edge)",
                }}
              />
            </div>

            {/* Google button container */}

            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div
                ref={googleButtonRef}
                style={{
                  width: "100%",
                  maxWidth: "400px",
                  display: "flex",
                  justifyContent: "center",
                  minHeight: googleClientId
                    ? "44px"
                    : "0",
                }}
              />

              {/* Google loading state */}

              {googleClientId &&
                !googleReady &&
                !googleError && (
                  <div className="row">
                    <Loader2
                      size={18}
                      className="auth-spinner"
                    />

                    <span>
                      Loading Google authentication...
                    </span>
                  </div>
                )}

              {/* Missing Google configuration */}

              {!googleClientId && (
                <>
                  <button
                    type="button"
                    disabled
                    style={{
                      width: "100%",
                      maxWidth: "400px",
                      background: "#ffffff",
                      color: "#333333",
                      border: "1px solid #dadce0",
                      borderRadius: "8px",
                      minHeight: "45px",
                      fontSize: "14px",
                      opacity: 0.8,
                    }}
                  >
                    <span
                      style={{
                        color: "#4285F4",
                        fontWeight: "bold",
                        fontSize: "19px",
                      }}
                    >
                      G
                    </span>

                    {register
                      ? "Sign up with Google"
                      : "Sign in with Google"}
                  </button>

                  <small
                    style={{
                      color: "#d97706",
                      textAlign: "center",
                    }}
                  >
                    Google authentication is not
                    configured. Check GOOGLE_CLIENT_ID
                    in the server environment.
                  </small>
                </>
              )}

              {/* Google authentication error */}

              {googleError && (
                <div
                  style={{
                    textAlign: "center",
                  }}
                >
                  <p
                    style={{
                      color: "#dc2626",
                      fontSize: "14px",
                    }}
                  >
                    Google authentication could not be
                    loaded.
                  </p>

                  <button
                    type="button"
                    className="soft"
                    onClick={() =>
                      window.location.reload()
                    }
                  >
                    Try again
                  </button>
                </div>
              )}

              {/* Google authentication processing */}

              {googleLoading && (
                <div className="row">
                  <Loader2
                    size={18}
                    className="auth-spinner"
                  />

                  <span>
                    Authenticating with Google...
                  </span>
                </div>
              )}
            </div>
          </>
        )}

        {/* Login and registration navigation */}

        <div
          style={{
            textAlign: "center",
            fontSize: "14px",
          }}
        >
          {register ? (
            <>
              Already have an account?{" "}

              <a className="action" href="/login">
                Log in
              </a>
            </>
          ) : (
            <>
              Don't have an account?{" "}

              <a className="action" href="/register">
                Create an account
              </a>
            </>
          )}
        </div>

        {/* Local demo accounts */}

        {config?.demo && !register && (
          <div
            style={{
              borderTop: "1px solid var(--edge)",
              paddingTop: "18px",
              marginTop: "8px",
            }}
          >
            <small
              style={{
                display: "block",
                textAlign: "center",
                marginBottom: "12px",
              }}
            >
              Local demo accounts
            </small>

            <div
              className="row flex"
              style={{
                justifyContent: "center",
              }}
            >
              {["patient", "doctor", "admin"].map(
                (account) => (
                  <button
                    key={account}
                    type="button"
                    className="soft"
                    disabled={loading || googleLoading}
                    onClick={() =>
                      handleDemoLogin(account)
                    }
                    style={{
                      textTransform: "capitalize",
                      flex: 1,
                    }}
                  >
                    {account}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {/* Loading animation */}

        <style jsx>{`
          :global(.auth-spinner) {
            animation: auth-spin 0.8s linear infinite;
          }

          @keyframes auth-spin {
            from {
              transform: rotate(0deg);
            }

            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    </>
  );
}