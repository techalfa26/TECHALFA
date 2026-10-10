import { Link } from "react-router-dom";
import Icon from "./Icon";

const hrEmail = "lekhtembhare258@gmail.com";

const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/team", "Team"],
  ["/events", "Events"],
  ["/gallery", "Gallery"],
  ["/opportunities", "Opportunities"],
  ["/contact", "Contact"],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-intro">
            <Link to="/" className="logo">
              <img className="logo-mark" src="/favicon.svg" alt="" />
              <span>TechAlfa<small>COMMUNITY</small></span>
            </Link>
            <p>A community for students to learn, build, and grow through technology and innovation.</p>
          </div>
          <div>
            <h2 className="footer-title">Explore</h2>
            <ul className="footer-links">
              {links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Contact</h2>
            <ul className="footer-links">
              <li><Link to="/contact">Contact TechAlfa</Link></li>
              <li><a href={`mailto:${hrEmail}`}>{hrEmail}</a></li>
            </ul>
          </div>
          <div className="footer-action">
            <h2 className="footer-title">Find your community</h2>
            <p>Meet fellow builders, discover upcoming events, and explore ways to get involved.</p>
            <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} TechAlfa Community</span>
          <span>TechAlfa Community · Learn, build, and grow together</span>
        </div>
      </div>
    </footer>
  );
}
