"use client";
import { api } from "../../lib/api";
import { fail } from "../../components/Session";
import { toast } from "sonner";
export default function Contact() {
  return (
    <>
      <h2>Contact support</h2>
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
              {k}
              <input
                name={k}
                type={k === "email" ? "email" : "text"}
                required
              />
            </label>
          ))}
          <label>
            Message
            <textarea name="message" required />
          </label>
          <button>Submit ticket</button>
        </form>
        <div>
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
