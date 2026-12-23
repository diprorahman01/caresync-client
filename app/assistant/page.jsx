"use client";
import { Sparkles, Send } from "lucide-react";
import { useRef, useState } from "react";
import { Private, fail } from "../../components/Session";
import { api } from "../../lib/api";
export default function Assistant() {
  const input = useRef(null),
    [messages, set] = useState([]),
    [busy, wait] = useState(false);
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget,
      question = form.question.value;
    if (!question.trim() || busy) return;
    wait(true);
    try {
      const reply = await api("/assistant", { question });
      set([...messages, { question, ...reply }]);
      form.reset();
    } catch (e) {
      fail(e);
    } finally {
      wait(false);
    }
  }
  return (
    <Private role="patient">
      <div className="chat panel stack">
        <div className="orb">
          <Sparkles />
        </div>
        <h2>AI Health Assistant</h2>
        <p>
          Explore a department for a fictional case. This cannot replace
          professional care. For emergencies, seek immediate local help.
          Questions may be sent to OpenAI.
        </p>
        {messages.map((m, i) => (
          <div key={i} className="line stack">
            <b className="bubble">{m.question}</b>
            <div>{m.answer}</div>
            <small>{m.department}</small>
            {m.docs.map((d) => (
              <a key={d._id} className="action" href={"/doctors?id=" + d._id}>
                {d.name} →
              </a>
            ))}
          </div>
        ))}
        {!messages.length && (
          <div className="row flex prompts">
            {[
              "Explore cardiology",
              "Explore dermatology",
              "Which doctor treats migraines?",
            ].map((q) => (
              <button
                className="soft"
                key={q}
                onClick={() => {
                  input.current.value = q;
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
            aria-label="Your sample question"
            disabled={busy}
            name="question"
            placeholder="Which department should I visit?"
            maxLength={800}
            required
          />
          <button disabled={busy}>
            <Send size={17} />
            {busy ? "Checking…" : "Send question"}
          </button>
        </form>
      </div>
    </Private>
  );
}
