import { Link } from "react-router-dom";
import Icon from "./Icon";
import { brandLogo, contactEmail, contactPhone } from "../data";

const hrEmail = contactEmail;

const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/events", "Events"],
  ["/#community-leadership", "Community Leadership"],
  ["/contact", "Contact Us"],
];

const communityLinks = [
  ["/join", "Join Community"],
  ["/#student-experiences", "Student Experiences"],
  ["/opportunities", "Opportunities"],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-intro">
            <Link to="/" className="logo">
              <img className="logo-mark" src={brandLogo} alt="" width="512" height="512" />
              <span>TechAlfa<small>INDIA</small></span>
            </Link>
            <p>A community for students to learn, build, and grow through technology and innovation.</p>
          </div>
          <div>
            <h2 className="footer-title">Quick Links</h2>
            <ul className="footer-links">
              {links.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Community</h2>
            <ul className="footer-links">
              {communityLinks.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}
            </ul>
          </div>
          <div className="footer-action">
            <h2 className="footer-title">Connect with us</h2>
            <p>Questions about joining or collaborating? Contact the TechAlfa India team.</p>
            <ul className="footer-links footer-contact-links">
              <li><Link to="/contact">Contact Us</Link></li>
              <li><a href={`mailto:${hrEmail}`}>{hrEmail}</a></li>
              <li><a href={`tel:${contactPhone.replace(/\s+/g, "")}`}>{contactPhone}</a></li>
            </ul>
            <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} TechAlfa India</span>
          <span className="footer-legal-links">
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-and-conditions">Terms and Conditions</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
