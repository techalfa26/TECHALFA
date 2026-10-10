import { Link } from "react-router-dom";
import Icon from "../components/Icon";

export default function Team() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <span className="eyebrow">The people behind TechAlfa</span>
          <h1>Meet the community team.</h1>
          <p className="lead">A community grows through the people who make room for others to learn, build, and contribute.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="empty-state team-empty">
          <span className="feature-icon"><Icon name="users" /></span>
          <h2>Team profiles are not available yet.</h2>
          <p>The current website does not include verified team member names, photos, roles, or LinkedIn profiles. We’ll share profiles here when those details are provided.</p>
          <Link className="btn primary" to="/join">Get involved <span aria-hidden="true">→</span></Link>
        </div>
      </section>
    </main>
  );
}
