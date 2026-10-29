import { Link } from "react-router-dom";
import Icon from "../components/Icon";

export default function Opportunities() {
  return (
    <main className="maintenance-page">
      <section className="wrap maintenance-layout">
        <div className="maintenance-copy">
          <span className="eyebrow">Opportunities</span>
          <h1>This Page Is Under Maintenance</h1>
          <p className="lead">We're working on something valuable. Opportunities for learning, collaboration, and professional growth will be available here soon. Check back for updates.</p>
          <div className="button-row">
            <Link className="btn primary" to="/">Back to Home <Icon name="arrow" /></Link>
            <Link className="btn secondary" to="/join">Join Community</Link>
          </div>
        </div>
        <div className="maintenance-art" role="img" aria-label="Illustration of a technology workspace under maintenance">
          <div className="maintenance-orbit maintenance-orbit-one" />
          <div className="maintenance-orbit maintenance-orbit-two" />
          <div className="maintenance-window">
            <span className="maintenance-window-dots"><i /><i /><i /></span>
            <Icon name="term" />
            <div className="maintenance-bars"><i /><i /><i /><i /></div>
            <span className="maintenance-status"><Icon name="clock" /> In progress</span>
          </div>
          <span className="maintenance-spark maintenance-spark-one">+</span>
          <span className="maintenance-spark maintenance-spark-two">+</span>
        </div>
      </section>
    </main>
  );
}
