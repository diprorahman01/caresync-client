"use client";
import { api } from "../../lib/api";
import { fail } from "../../components/Session";
import { toast } from "sonner";
export default function Contact() {
  const number = process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || "";
  const dial = number.replace(/[ ()-]/g, "");
  const active = /^\+?[1-9]\d{6,14}$|^0\d{7,12}$/.test(dial);
  return (
    <>
      <div className="overline">CareSync support</div>
      <h2>How can we help?</h2>
      <div className="split">
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            api("/contact", Object.fromEntries(new FormData(f)))
              .then((v) => {
                toast.success("Ticket created · " + v.reference);
                f.reset();
              })
              .catch(fail);
          }}
        >
          {["name", "email", "subject"].map((k) => (
            <label key={k}>
              {k[0].toUpperCase() + k.slice(1)}
              <input
                name={k}
                type={k === "email" ? "email" : "text"}
                required
              />
            </label>
          ))}
          <label>
            Message
            <textarea
              placeholder="Describe your issue without sharing personal health information."
              name="message"
              required
            />
          </label>
          <button>Send support request</button>
        </form>
        <div className="panel">
          <small>Service area</small>
          <h3>Dhaka, Bangladesh</h3>
          <h3>Support hotline</h3>
          {active ? (
            <a className="action" href={"tel:" + dial}>{number}</a>
          ) : (
            <div>
              <strong>+880 1XXX XXX 000</strong>
              <small>Demo number only · Calls are disabled</small>
            </div>
          )}
          <p>For booking or payment questions, send a support request using the form.</p>
          <p>Emergency services in Bangladesh · <strong>999</strong></p>
          <iframe
            title="Dhaka area map"
            width="100%"
            height="300"
            src="https://www.openstreetmap.org/export/embed.html?bbox=90.32%2C23.70%2C90.48%2C23.85&layer=mapnik"
          />
        </div>
      </div>
    </>
  );
}
