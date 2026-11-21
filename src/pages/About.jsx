import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import { brandLogo, homeAboutImage } from "../data";
import usePublicCollection from "../usePublicCollection";

const focusAreas = [
  ["cpu", "Technical Learning", "Build strong technical foundations through continuous learning and practical exploration."],
  ["lightbulb", "Innovation & Projects", "Turn ideas into practical solutions through experimentation and collaborative building."],
  ["users", "Community Collaboration", "Connect learners, developers, educational institutions, and technology professionals."],
  ["calendar", "Events & Hackathons", "Create opportunities for participation, teamwork, and hands-on problem-solving."],
  ["brief", "Career & Skill Development", "Support portfolio building, practical experience, and continued professional growth."],
];

export default function About() {
  const { data: contentRecords, error } = usePublicCollection("websiteContent", []);
  const aboutContent = contentRecords.find((item) => item.id === "about") || {};
  return (
    <main>
      <section className="about-hero">
        <div className="wrap about-hero-grid">
          <div className="about-hero-copy">
            <span className="eyebrow">About TechAlfa</span>
            <h1>Where curiosity becomes collaboration.</h1>
            <p className="lead">{aboutContent.intro || "TechAlfa brings students, educational institutions, and industry closer through technology, practical learning, and a community built to help people grow."}</p>
            {error && <p className="form-message error" role="status">Updated About content could not be loaded. Showing the existing page content.</p>}
            <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
          </div>
          <Reveal className="about-hero-visual">
            <img src={aboutContent.aboutImage || homeAboutImage} alt="TechAlfa community and technology" fetchPriority="high" />
            <span className="about-hero-image-caption"><Icon name="users" /> Building ideas together</span>
          </Reveal>
        </div>
      </section>

      <section className="wrap section about-values" aria-label="TechAlfa vision and mission">
        <Reveal as="article" className="about-value-card">
          <span className="feature-icon"><Icon name="eye" /></span>
          <span className="eyebrow">Our Vision</span>
          <h2>{aboutContent.visionTitle || "Make connection a catalyst for impact."}</h2>
          <p>{aboutContent.vision || "To build an inclusive technology ecosystem where students, educational institutions, and industry connect to learn, innovate, and create meaningful impact."}</p>
        </Reveal>
        <Reveal as="article" className="about-value-card about-value-highlight" delay={90}>
          <span className="feature-icon"><Icon name="rocket" /></span>
          <span className="eyebrow">Our Mission</span>
          <h2>{aboutContent.missionTitle || "Make growth practical, shared, and open to all."}</h2>
          <p>{aboutContent.mission || "To empower aspiring technologists through collaborative learning, practical projects, technical events, knowledge sharing, and opportunities that support continuous growth."}</p>
        </Reveal>
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Our direction</span><h2>What We Focus On</h2></div>
            <p className="section-intro">We create opportunities for people to learn together, put ideas into practice, and move forward with confidence.</p>
          </div>
          <div className="about-focus-grid">
            {focusAreas.map(([icon, title, description], index) => (
              <Reveal as="article" className="feature-card about-focus-card" delay={index * 55} key={title}>
                <span className="feature-icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <Reveal as="div" className="about-find-card">
          <div className="about-find-image">
            <img src={brandLogo} alt="TechAlfa India logo" loading="lazy" />
            <span>From shared learning to real projects</span>
          </div>
          <div className="about-find-copy">
            <span className="eyebrow">Find Your Place</span>
            <h2>Find Your Place at TechAlfa</h2>
            <p>Every great journey starts with a place to belong. Whether you’re a student exploring technology, a developer building projects, or an organization looking to collaborate, TechAlfa gives you opportunities to learn, contribute, and grow alongside a community of passionate people.</p>
            <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
