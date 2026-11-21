import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import { teamMembers } from "../data";
import usePublicCollection from "../usePublicCollection";

export default function Team() {
  const { data: publicMembers, error } = usePublicCollection("teamMembers", []);
  const members = [...teamMembers, ...publicMembers];
  return (
    <main>
      <section className="team-page-hero">
        <div className="wrap team-page-hero-copy">
          <span className="eyebrow">Our Community</span>
          <h1>Meet the team.</h1>
          <p className="lead">Meet the people who help guide the TechAlfa community.</p>
        </div>
      </section>
      <section className="section section-tint">
        <div className="wrap">
          {error && <p className="form-message error" role="status">Live team profiles could not be loaded. Showing the current published team information.</p>}
          <div className="team-section-heading">
            <div><span className="eyebrow">Leadership</span><h2>Community leadership</h2></div>
          </div>
          <div className="team-leader-grid">
            {members.map((leader, index) => (
              <Reveal as="article" className="team-profile-card" delay={index * 80} key={leader.id || `${leader.position}-${leader.name}`}>
                <div className="team-profile-portrait">
                  {leader.image ? <img src={leader.image} alt={leader.name} loading="lazy" /> : <span className="admin-person-placeholder">{leader.name?.slice(0, 1)}</span>}
                </div>
                <div className="team-profile-content">
                  <span className="tag">{leader.role || leader.position}</span>
                  <h3>{leader.name}</h3>
                  {leader.socialLink && <a className="text-link" href={leader.socialLink} target="_blank" rel="noopener noreferrer">Connect with {leader.name}</a>}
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
