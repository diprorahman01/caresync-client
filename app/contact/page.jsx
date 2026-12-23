"use client";
import { api } from "../../lib/api";
import { fail } from "../../components/Session";
import { toast } from "sonner";
export default function Contact() {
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
          <p>
            For non-urgent support, submit a demo ticket. No live support line
            is staffed.
          </p>
          {process.env.NEXT_PUBLIC_SUPPORT_PHONE && (
            <a
              className="action"
              href={"tel:" + process.env.NEXT_PUBLIC_SUPPORT_PHONE}
            >
              Support · {process.env.NEXT_PUBLIC_SUPPORT_PHONE}
            </a>
          )}
          <p>Emergency services in Bangladesh · 999</p>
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
