import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Icon from "./Icon";
import { brandLogo } from "../data";

const items = [
  ["/", "Home"],
  ["/about", "About"],
  ["/events", "Events"],
  ["/team", "Team"],
  ["/gallery", "Gallery"],
  ["/opportunities", "Opportunities"],
  ["/contact", "Contact Us"],
];

export default function Navbar() {
  const [menuPath, setMenuPath] = useState(null);
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    try {
      return window.localStorage.getItem("techalfa-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const location = useLocation();
  const menuOpen = menuPath === location.pathname;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem("techalfa-theme", theme);
    } catch {
      // The selected theme remains active for this page session.
    }
  }, [theme]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <nav className="nav wrap" aria-label="Main navigation">
        <Link to="/" className="logo" aria-label="TechAlfa India home">
          <img className="logo-mark" src={brandLogo} alt="" width="1412" height="1114" />
          <span>TechAlfa<small>INDIA</small></span>
        </Link>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuPath(menuOpen ? null : location.pathname)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className={`nav-content${menuOpen ? " is-open" : ""}`} id="primary-navigation">
          <div className="links">
            {items.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === "/"} onClick={() => setMenuPath(null)}>
                {label}
              </NavLink>
            ))}
          </div>
          <button className="theme-toggle" type="button" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} aria-pressed={theme === "dark"} onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}>
            <Icon name={theme === "dark" ? "sun" : "moon"} />
          </button>
          <Link className="btn secondary nav-admin" to="/admin/login" onClick={() => setMenuPath(null)}>
            Admin Login
          </Link>
          <Link className="btn primary nav-join" to="/join" onClick={() => setMenuPath(null)}>
            Join Community <Icon name="arrow" />
          </Link>
        </div>
      </nav>
    </header>
  );
}
