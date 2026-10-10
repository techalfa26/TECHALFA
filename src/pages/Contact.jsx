import { Link } from "react-router-dom";
import Icon from "../components/Icon";

const hrEmail = "lekhtembhare258@gmail.com";

export default function Contact() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap page-hero-row">
          <div><span className="eyebrow">Get in touch</span><h1>Contact TechAlfa</h1></div>
          <p className="lead">Have a question about joining the community or getting involved? Reach out using the contact information available below.</p>
        </div>
      </section>
      <section className="wrap section contact-section">
        <article className="contact-card">
          <span className="feature-icon"><Icon name="chat" /></span>
          <h2>Community enquiries</h2>
          <p>This email address is provided for TechAlfa registration enquiries.</p>
          <a className="contact-email" href={`mailto:${hrEmail}`}><Icon name="term" />{hrEmail}</a>
          <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
        </article>
      </section>
    </main>
  );
}
