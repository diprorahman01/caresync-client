import { HeartPulse, ShieldCheck, Hospital, ArrowRight } from "lucide-react";
export default function About() {
  return (
    <>
      <div className="story">
        <div>
          <div className="overline">About CareSync</div>
          <h2>One place to plan your care.</h2>
          <p>
            Explore how an appointment works from the first search to the
            follow-up. CareSync models online and in-person visits across
            Bangladesh.
          </p>
          <a className="btn" href="/doctors">
            Explore specialists <ArrowRight size={17} />
          </a>
        </div>
        <img src="/6.jpg" alt="Clinician checking a phone" />
      </div>
      <div className="grid">
        {[
          [
            HeartPulse,
            "Our mission",
            "Make it easier to compare fees, times and consultation options before reserving a visit.",
          ],
          [
            ShieldCheck,
            "How review works",
            "An administrator reviews the sample licence and certificate submitted for each doctor account. All profiles are fictional.",
          ],
          [
            Hospital,
            "Partner centres",
            "See how clinics such as Maple Medical Centre and Lakeview Health organise their departments.",
          ],
        ].map(([Icon, t, d]) => (
          <article className="panel" key={t}>
            <Icon color="var(--accent)" />
            <h3>{t}</h3>
            <p>{d}</p>
          </article>
        ))}
      </div>
      <section className="panel between flex">
        <div>
          <h3>Explore the clinic directory</h3>
          <p>
            For learning only. CareSync has no clinical advisory team and does
            not provide medical care.
          </p>
        </div>
        <a className="action" href="/departments">
          All clinics →
        </a>
      </section>
    </>
  );
}
