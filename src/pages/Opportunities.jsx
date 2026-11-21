import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { opportunities } from "../data";
import usePublicCollection from "../usePublicCollection";

export default function Opportunities() {
  const { data: publicOpportunities, error } = usePublicCollection("opportunities", opportunities);
  const visibleOpportunities = publicOpportunities.filter((opportunity) => opportunity.published !== false);
  return (
    <main className="opportunity-page">
      <section className="page-hero">
        <div className="wrap">
          <span className="eyebrow">Opportunities</span>
          <h1>Build your next chapter with TechAlfa.</h1>
          <p className="lead">Explore leadership roles, community programs, event opportunities, and career growth pathways designed for student builders and emerging creators.</p>
        </div>
      </section>

      <section className="wrap section">
        {error && <p className="form-message error" role="status">Live opportunities could not be loaded. Showing the current published information.</p>}
        {visibleOpportunities.length ? <div className="opportunity-grid">
          {visibleOpportunities.map((opportunity) => (
            <article className="opportunity-card" key={opportunity.id}>
              <span className="feature-icon"><Icon name={opportunity.category === "COMMUNITY" ? "users" : opportunity.category === "EVENTS" ? "calendar" : opportunity.category === "CAREER" ? "brief" : "rocket"} /></span>
              <span className="tag">{opportunity.category}</span>
              <h2>{opportunity.title}</h2>
              <p>{opportunity.description}</p>
              <div className="opportunity-card-footer">
                <span><Icon name="clock" /> {opportunity.deadline}</span>
                {/^https?:\/\//i.test(opportunity.applicationLink || "")
                  ? <a className="btn primary" href={opportunity.applicationLink} target="_blank" rel="noopener noreferrer">Apply now <Icon name="arrow" /></a>
                  : <Link className="btn primary" to={opportunity.applicationLink || "/join"}>Apply now <Icon name="arrow" /></Link>}
              </div>
            </article>
          ))}
        </div> : <p className="home-empty-message">There are no opportunities available right now.</p>}
      </section>
    </main>
  );
}
