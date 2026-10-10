import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import EventCard from "../components/EventCard";
import { events, pillars } from "../data";

const upcomingEvents = events.filter((event) => event.status === "upcoming");
const pastEvents = events.filter((event) => event.status === "past");

const activities = [
  ["cpu", "Technical workshops & bootcamps", "Build practical skills through focused learning sessions and guided technical tracks."],
  ["code", "Hackathons & coding events", "Take on real-world challenges, experiment with ideas, and learn by making."],
  ["users", "Peer learning & collaboration", "Share knowledge, work across campuses, and grow alongside other student builders."],
  ["rocket", "Projects & career preparation", "Gain hands-on experience and explore career, internship, and leadership opportunities."],
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <img className="hero-brand-logo" src="/favicon.svg" alt="TechAlfa" />
            <span className="eyebrow">A community for student builders</span>
            <h1>Learn together.<br /><span>Build what’s next.</span></h1>
            <p className="lead">TechAlfa brings students together through technical learning, hackathons, peer collaboration, and hands-on projects.</p>
            <div className="button-row">
              <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
              <Link className="btn secondary" to="/events"><Icon name="calendar" /> Explore Events</Link>
            </div>
          </div>
          <div className="hero-visual">
            <img className="hero-image" src="/images/event1.jpg" alt="TechAlfa community members at a hackathon" />
            <div className="hero-image-note">
              <span className="image-note-icon"><Icon name="code" /></span>
              <span><strong>Ideas become projects</strong><small>Learn, collaborate, and build together</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap stats-section" aria-label="TechAlfa community statistics">
        <div className="stats">
          {[["150+", "Community Members"], ["20+", "Partner Colleges"], ["2+", "Hackathons Hosted"], ["5+", "Workshops & Bootcamps"]].map(([value, label]) => (
            <div key={label}><strong>{value}</strong><span>{label}</span></div>
          ))}
        </div>
      </section>

      <section className="section wrap home-about" id="about-techalfa">
        <div className="home-about-copy">
          <span className="eyebrow">About TechAlfa</span>
          <h2>Make learning practical. Make building a team effort.</h2>
          <p>TechAlfa is a student technology community focused on learning by doing. Through technical workshops, bootcamps, hackathons, and collaborative projects, students can strengthen their skills and learn from one another.</p>
          <p>From exploring new technologies to preparing for opportunities, the community creates room for students to practice, share ideas, and grow together.</p>
          <Link className="text-link" to="/about">More about TechAlfa <Icon name="arrow" /></Link>
        </div>
        <div className="about-highlights">
          <div><span className="highlight-icon"><Icon name="code" /></span><span><strong>Learn by building</strong><small>Practice skills on projects and challenges.</small></span></div>
          <div><span className="highlight-icon highlight-cyan"><Icon name="users" /></span><span><strong>Grow through collaboration</strong><small>Learn with peers across the community.</small></span></div>
          <div><span className="highlight-icon highlight-violet"><Icon name="rocket" /></span><span><strong>Explore new opportunities</strong><small>Take part in events, leadership, and career initiatives.</small></span></div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Community calendar</span><h2>Upcoming Events</h2></div>
            <Link className="text-link" to="/events">View all events <Icon name="arrow" /></Link>
          </div>
          {upcomingEvents.length > 0 ? (
            <div className="event-grid">{upcomingEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>
          ) : (
            <p className="home-empty-message">No upcoming event is scheduled yet. Check back soon for the next TechAlfa experience.</p>
          )}
        </div>
      </section>

      <section className="section wrap">
        <div className="section-heading">
          <div><span className="eyebrow">Community Archive</span><h2>Past Events</h2></div>
          <Link className="text-link" to="/events">Browse event archive <Icon name="arrow" /></Link>
        </div>
        {pastEvents.length > 0 ? (
          <div className="event-grid">{pastEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>
        ) : (
          <div className="empty-state"><h3>Event archive coming soon</h3><p>Past TechAlfa events will appear here when event details are available.</p></div>
        )}
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Our community in action</span><h2>What We Do</h2></div>
            <p className="section-intro">Create, practice, and grow through real community activities.</p>
          </div>
          <div className="activity-grid">
            {activities.map(([icon, title, description]) => (
              <article className="activity-card" key={title}>
                <span className="feature-icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap">
        <div className="section-heading">
          <div><span className="eyebrow">Your next step</span><h2>Why Join TechAlfa?</h2></div>
          <Link className="btn primary" to="/join">Join the community <Icon name="arrow" /></Link>
        </div>
        <div className="benefit-grid">
          {pillars.map(([icon, , title, description]) => (
            <article className="benefit-card" key={title}>
              <span className="benefit-icon"><Icon name={icon} /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section section-tint">
        <div className="wrap leaders-row">
          <div>
            <span className="eyebrow">The people who bring us together</span>
            <h2>Leaders</h2>
            <p>Meet the people helping shape and support the TechAlfa community.</p>
          </div>
          <div className="leaders-availability">
            <p>Verified leader profiles are not available on the current website.</p>
            <Link className="text-link" to="/team">Meet the Team <Icon name="arrow" /></Link>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="cta-panel">
          <span className="eyebrow">Build with the community</span>
          <h2>Bring your curiosity. Find your people.</h2>
          <p>Join student builders learning new skills, sharing ideas, and making projects together.</p>
          <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
        </div>
      </section>
    </main>
  );
}
