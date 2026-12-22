export default function About() {
  return (
    <>
      <h2>About CareSync</h2>
      <div className="grid">
        <div className="panel">
          <h3>Our mission</h3>
          <p>
            Make specialist care easier to arrange in Bangladesh, with visible
            fees and times before booking.
          </p>
        </div>
        <div className="panel">
          <h3>Advisory team & standards</h3>
          <p>
            This teaching demo models a clinical review team checking medical
            registration, clinic affiliation and certificates. It has no real
            clinical advisers.
          </p>
        </div>
        <div className="panel">
          <h3>Partner centres</h3>
          <p>
            Explore fictional clinics such as Maple Medical Centre and Lakeview
            Health.
          </p>
          <a className="action" href="/departments">
            Explore clinics →
          </a>
        </div>
      </div>
    </>
  );
}
