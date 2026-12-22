"use client";
import { useState } from "react";
import { Private, fail } from "../../components/Session";
import { api } from "../../lib/api";
export default function Assistant() {
  const [messages, set] = useState([]),
    [busy, wait] = useState(false);
  async function send(e) {
    e.preventDefault();
    const form = e.currentTarget,
      question = form.question.value;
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
      <div className="narrow panel stack">
        <h2>AI Health Assistant</h2>
        <p>
          For department guidance only. This cannot replace professional care.
          For emergencies, seek immediate local help. Use fictional examples
          only. Questions may be sent to OpenAI.
        </p>
        {messages.map((m, i) => (
          <div key={i} className="line stack">
            <b>{m.question}</b>
            <div>{m.answer}</div>
            <small>{m.department}</small>
            {m.docs.map((d) => (
              <a key={d._id} className="action" href={"/doctors?id=" + d._id}>
                {d.name} →
              </a>
            ))}
          </div>
        ))}
        <form className="stack" onSubmit={send}>
          <textarea
            name="question"
            placeholder="Which department should I visit?"
            maxLength={800}
            required
          />
          <button disabled={busy}>
            {busy ? "Checking…" : "Send question"}
          </button>
        </form>
      </div>
    </Private>
  );
}
