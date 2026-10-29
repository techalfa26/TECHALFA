import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import { communityLeaders } from "../data";

export default function Team() {
  return (
    <main>
      <section className="team-page-hero">
        <div className="wrap team-page-hero-copy">
          <span className="eyebrow">Our Community</span>
          <h1>Meet the team.</h1>
          <p className="lead">A community grows through the people who make room for others to learn, build, and contribute. Meet the leadership roles that help guide TechAlfa.</p>
        </div>
      </section>
      <section className="section section-tint">
        <div className="wrap">
          <div className="team-section-heading">
            <div><span className="eyebrow">Leadership</span><h2>Community leadership</h2></div>
            <p className="section-intro">Profile names, portraits, and biographies are placeholders until verified information is available.</p>
          </div>
          <div className="team-leader-grid">
            {communityLeaders.map((leader, index) => (
              <Reveal as="article" className="team-profile-card" delay={index * 80} key={leader.position}>
                <div className={`team-profile-portrait team-profile-portrait-${index + 1}`} aria-hidden="true">
                  <span>{leader.initials}</span>
                  <small>Portrait placeholder</small>
                </div>
                <div className="team-profile-content">
                  <span className="tag">{leader.position}</span>
                  <h3>{leader.name}</h3>
                  <p>{leader.bio}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section team-join-section">
        <div>
          <span className="eyebrow">Get involved</span>
          <h2>Help shape a community that builds together.</h2>
          <p>Interested in learning, contributing, or supporting community activities? Start by joining TechAlfa.</p>
        </div>
        <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
      </section>
    </main>
  );
}
