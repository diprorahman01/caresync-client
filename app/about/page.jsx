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
            "Our vision",
            "People across Bangladesh should be able to find a suitable specialist, whether they live near a clinic or need a video visit.",
          ],
          [
            Hospital,
            "Partner centres",
            "Our demo connects Maple Medical Centre in Dhaka, Bluebell Clinic in Chattogram and Lakeview Health in Sylhet.",
          ],
        ].map(([Icon, t, d]) => (
          <article className="panel" key={t}>
            <Icon color="var(--accent)" />
            <h3>{t}</h3>
            <p>{d}</p>
          </article>
        ))}
      </div>
      <section>
        <div className="overline">Academic demonstration</div>
        <h2>Clinical advisory team</h2>
        <p>These fictional roles illustrate how a clinical team could review the service.</p>
        <div className="grid">
          {[
            ["Dr. Farhan Ahmed", "Cardiology", "Reviews how specialist credentials and clinic details are presented."],
            ["Dr. Nabila Karim", "Neurology", "Reviews the assistant’s department suggestions and emergency warnings."],
            ["Dr. Arif Hasan", "Pediatrics", "Checks that booking instructions are clear for parents and caregivers."],
          ].map(([name, field, task]) => (
            <article className="panel" key={name}>
              <small>{field}</small>
              <h3>{name}</h3>
              <p>{task}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Clinical standards</h2>
        <p><strong>Credential review.</strong> An administrator checks the sample licence and certificate before a doctor appears in the directory.</p>
        <p><strong>Patient information.</strong> Use fictional details only. Patients can view their own visits, and clinicians can review their assigned appointments.</p>
        <p><strong>Scope of guidance.</strong> The assistant suggests departments. It cannot diagnose or prescribe. For emergencies, seek immediate local help.</p>
      </section>
      <section className="panel between flex">
        <div>
          <h3>Explore the clinic directory</h3>
          <p>
            CareSync is an academic demo. All profiles and centres are fictional.
          </p>
        </div>
        <a className="action" href="/departments">
          All clinics →
        </a>
      </section>
    </>
  );
}
