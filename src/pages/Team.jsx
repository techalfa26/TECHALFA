import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import { teamMembers } from "../data";
import usePublicCollection from "../usePublicCollection";
import teamPlaceholder from "../assets/team-placeholder.svg";

export default function Team() {
  const headingText = "Meet the Team";
  const [heading, setHeading] = useState(() => (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? headingText
      : ""
  ));
  const { data: publicMembers, error } = usePublicCollection("teamMembers", []);
  const visiblePublicMembers = publicMembers.filter(
    (member) => !/gonarkar/i.test(member.name?.trim() || ""),
  );
  const publicMembersByName = new Map(visiblePublicMembers.map((member) => [member.name?.trim().toLowerCase(), member]));
  const builtInNames = new Set(teamMembers.map((member) => member.name.trim().toLowerCase()));
  const members = [
    ...teamMembers.map((member) => ({
      ...member,
      ...publicMembersByName.get(member.name.trim().toLowerCase()),
    })),
    ...visiblePublicMembers.filter((member) => !builtInNames.has(member.name?.trim().toLowerCase())),
  ].filter((member) => member.published !== false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    let position = 0;
    const timer = window.setInterval(() => {
      position += 1;
      setHeading(headingText.slice(0, position));
      if (position >= headingText.length) window.clearInterval(timer);
    }, 75);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main>
      <section className="team-page-hero">
        <div className="wrap team-page-hero-copy">
          <span className="eyebrow">Our Community</span>
          <h1 aria-label={headingText}>{heading}</h1>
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
                  <img
                    src={leader.image || teamPlaceholder}
                    alt={leader.image ? leader.name : `${leader.name} profile placeholder`}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = teamPlaceholder;
                    }}
                  />
                </div>
                <div className="team-profile-content">
                  <span className="tag">{leader.role || leader.position}</span>
                  <h3>{leader.name}</h3>
                  {(leader.linkedinUrl || leader.socialLink) && (
                    <a
                      className="team-linkedin-icon"
                      href={leader.linkedinUrl || leader.socialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${leader.name}'s LinkedIn profile`}
                      title={`LinkedIn: ${leader.name}`}
                    >
                      <Icon name="linkedin" />
                    </a>
                  )}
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
