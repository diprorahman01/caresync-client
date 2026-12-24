"use client";
import { doctorPortrait } from "../../lib/portraits.mjs";
import {
  Sparkles,
  Send,
  ArrowUpRight,
  RotateCcw,
  CalendarDays,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Private, fail } from "../../components/Session";
import { api } from "../../lib/api";
import styles from "./assistant.module.css";
const samples = [
  "Which department handles migraines?",
  "I want a skin check",
  "Who sees children?",
];
export default function Assistant() {
  const input = useRef(null),
    latest = useRef(null);
  const [messages, set] = useState([]),
    [busy, wait] = useState(false),
    [draft, edit] = useState("");
  useEffect(() => {
    if (messages.length) latest.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  async function send(event) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy) return;
    wait(true);
    try {
      const reply = await api("/assistant", {
        question,
        history: messages
          .filter((m) => !m.urgent)
          .slice(-3)
          .map((m) => m.question),
      });
      set((previous) => [...previous.slice(-15), { question, ...reply }]);
      edit("");
    } catch (e) {
      fail(e);
    } finally {
      wait(false);
    }
  }
  return (
    <Private role="patient">
      <section className={"panel stack chat " + styles.shell}>
        <div className="orb">
          <Sparkles />
        </div>
        <h2>AI Health Assistant</h2>
        <p>
          Find a department and see who has an opening. This academic demo
          cannot diagnose you or replace medical advice. For an emergency, seek
          immediate local help.
        </p>
        <div className={styles.notice}>
          Use fictional examples only. Your question and up to three previous
          questions may be sent to Google Gemini or OpenAI, depending on the configured AI provider. Leave out names and personal details.
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            className="link"
            disabled={busy}
            onClick={() => {
              set([]);
              edit("");
              input.current?.focus();
            }}
          >
            <RotateCcw size={15} /> New conversation
          </button>
        )}
        <div role="log" aria-live="polite" className="stack">
          {messages.map((m, i) => (
            <article
              key={i}
              className="stack line"
              ref={i === messages.length - 1 ? latest : null}
            >
              <b className="bubble">{m.question}</b>
              <div className="between flex">
                <strong>{m.urgent ? "Seek urgent help" : m.department}</strong>
                <small>
                  {m.mode === "ai"
                    ? "AI guidance"
                    : m.urgent
                      ? "Safety notice"
                      : "Directory only"}
                </small>
              </div>
              <div className={m.urgent ? styles.alert : undefined}>
                {m.answer}
              </div>
              {!m.urgent && m.department && (
                <>
                  {m.docs?.length ? (
                    m.docs.map((d) => (
                      <a
                        key={d._id}
                        className={styles.doc}
                        href={"/doctors?id=" + encodeURIComponent(d._id)}
                      >
                        <img src={doctorPortrait(d)} alt="" />
                        <span>
                          <strong>{d.name}</strong>
                          <small>
                            {d.clinic} · {d.city}
                          </small>
                          <small>
                            <CalendarDays size={13} /> {d.date} · {d.start}{" "}
                            (Bangladesh) · ৳{d.fee}
                          </small>
                        </span>
                        <b>
                          View slots <ArrowUpRight size={15} />
                        </b>
                      </a>
                    ))
                  ) : (
                    <small>No upcoming slots found in this department.</small>
                  )}
                  <a
                    className="action"
                    href={
                      "/doctors?department=" + encodeURIComponent(m.department)
                    }
                  >
                    Browse {m.department} →
                  </a>
                </>
              )}
            </article>
          ))}
          {busy && (
            <span className={styles.wait} role="status">
              Checking the directory <i />
              <i />
              <i />
            </span>
          )}
        </div>
        {!messages.length && (
          <div className="prompts row flex">
            {samples.map((q) => (
              <button
                disabled={busy}
                className="soft"
                key={q}
                onClick={() => {
                  edit(q);
                  input.current.focus();
                }}
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <form className="stack" onSubmit={send}>
          <textarea
            ref={input}
            rows={3}
            aria-label="Your sample question"
            disabled={busy}
            placeholder={
              messages.length
                ? "Ask a follow-up question…"
                : "Which department should I visit?"
            }
            value={draft}
            onChange={(e) => edit(e.target.value)}
            maxLength={800}
            required
          />
          <div className="between flex">
            <small>{draft.length} / 800</small>
            <button disabled={!draft.trim() || busy}>
              <Send size={16} /> {busy ? "Checking…" : "Send question"}
            </button>
          </div>
        </form>
      </section>
    </Private>
  );
}
