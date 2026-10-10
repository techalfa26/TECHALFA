import Icon from "../components/Icon";
import { Link } from "react-router-dom";
import { pillars } from "../data";

export default function About() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <span className="eyebrow">About TechAlfa</span>
          <h1>A community where student ideas find momentum.</h1>
          <p className="lead">TechAlfa connects students who want to learn by doing, share what they know, and build meaningful technology together.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="mission-grid">
          <article className="mission-card">
            <span className="eyebrow">Our mission</span>
            <h2>Make technology learning collaborative and hands-on.</h2>
            <p>We create space for students to experiment with new ideas, work across disciplines, and learn through projects, events, and community.</p>
          </article>
          <article className="mission-card mission-card-highlight">
            <span className="eyebrow">Our vision</span>
            <h2>More students shaping the future of technology.</h2>
            <p>We want a welcoming community where curiosity is encouraged and learners can find the people, practice, and opportunities to grow.</p>
          </article>
        </div>
      </section>
      <section className="section section-tint">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">How we bring it to life</span><h2>Learn, build, and grow</h2></div>
            <p className="section-intro">Explore the activities and opportunities that bring students together across the TechAlfa community.</p>
          </div>
          <div className="feature-grid">
            {pillars.map(([icon, label, title, description]) => (
              <article className="feature-card pillar-card" key={title}>
                <span className="feature-icon"><Icon name={icon} /></span>
                <span className="eyebrow">{label}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section about-cta">
        <div><span className="eyebrow">Find your place</span><h2>There’s more than one way to get involved.</h2></div>
        <Link className="btn primary" to="/join">Join the community <Icon name="arrow" /></Link>
      </section>
    </main>
  );
}
