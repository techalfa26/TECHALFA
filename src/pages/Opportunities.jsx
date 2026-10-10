import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { career } from "../data";

export default function Opportunities() {
  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <span className="eyebrow">Career &amp; leadership</span>
          <h1>Level up your tech career.</h1>
          <p className="lead">Explore leadership, internship, and volunteer opportunities to gain experience and contribute to the community.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="feature-grid opportunity-grid">
          {career.map(([icon, label, title, description, meta, cta]) => (
            <article className="feature-card opportunity-card" key={title}>
              <span className="feature-icon"><Icon name={icon} /></span>
              <span className="tag">{label}</span>
              <h2>{title}</h2>
              <p>{description}</p>
              <div className="opportunity-card-footer">
                <span>{meta}</span>
                <Link className="text-link" to="/join">{cta} <Icon name="arrow" /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="section section-tint">
        <div className="wrap partner-section">
          <span className="eyebrow">Ecosystem partners &amp; sponsors</span>
          <h2>Supported by global tech leaders and universities</h2>
          <div className="partner-list">
            {["AWS Educate", "GitHub Campus", "Postman", "MongoDB", "Devfolio", "Polygon Labs"].map((partner) => (
              <span className="partner-chip" key={partner}>{partner}</span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
