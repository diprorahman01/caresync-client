"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../lib/api";
import { toast, Toaster } from "sonner";
import { useRouter } from "next/navigation";
const Context = createContext(null);
export const useApp = () => useContext(Context);
export const fail = (e) => toast.error(e.message || "Check your connection");
export function Session({ children }) {
  const [user, setUser] = useState(null),
    [config, setConfig] = useState({ departments: [] }),
    [ready, readySet] = useState(false),
    router = useRouter();
  const refresh = () =>
    api("/config")
      .then(setConfig)
      .catch(() => toast.error("Start the CareSync API to load specialists"));
  useEffect(() => {
    refresh();
    if (localStorage.session)
      api("/me")
        .then(setUser)
        .catch(fail)
        .finally(() => readySet(true));
    else readySet(true);
    document.documentElement.dataset.theme = localStorage.theme || "dark";
  }, []);
  function login({ token, user }) {
    localStorage.session = token;
    setUser(user);
    toast.success("Welcome, " + user.name);
    const back = sessionStorage.returnTo;
    sessionStorage.removeItem("returnTo");
    router.push(
      back?.startsWith("/doctors?") && user.role === "patient"
        ? back
        : "/dashboard/" + user.role,
    );
  }
  function logout() {
    localStorage.removeItem("session");
    setUser(null);
    router.replace("/");
    toast.success("Signed out");
  }
  return (
    <Context.Provider
      value={{ user, setUser, config, refresh, ready, login, logout }}
    >
      {children}
      <Toaster richColors position="bottom-right" />
    </Context.Provider>
  );
}
export function Private({ children, role }) {
  const { user, ready } = useApp();
  if (!ready)
    return <p className="panel narrow loading">Checking your session…</p>;
  if (!user)
    return (
      <div className="panel result narrow stack">
        <small>Member access</small>
        <h2>Sign in to continue</h2>
        <a className="btn" href="/login">
          Log in
        </a>
      </div>
    );
  if (role && user.role !== role)
    return (
      <a href={"/dashboard/" + user.role}>Open your {user.role} dashboard →</a>
    );
  return children;
}
