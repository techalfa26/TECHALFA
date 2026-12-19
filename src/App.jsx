import { useEffect } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import "./styles.css";
import Seo from "./components/Seo";
import Intro from "./components/Intro";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import Team from "./pages/Team";
import Gallery from "./pages/Gallery";
import Join from "./pages/Join";
import Contact from "./pages/Contact";
import Fest from "./pages/Fest";
import Opportunities from "./pages/Opportunities";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsAndConditions from "./pages/TermsAndConditions";

function ScrollTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const frame = window.requestAnimationFrame(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
}

function BackNavigation() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  if (pathname === "/" || pathname.startsWith("/admin") || pathname.startsWith("/events/")) return null;

  function goBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1);
      return;
    }
    navigate("/", { replace: true });
  }

  return (
    <div className="wrap inner-page-back">
      <button className="back-navigation-button" type="button" onClick={goBack}>
        <span aria-hidden="true">←</span> Back
      </button>
    </div>
  );
}

export function AppContent() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <>
      {!isAdminRoute && <Seo />}
      <ScrollTop />
      {!isAdminRoute && <Intro />}
      {!isAdminRoute && <Navbar />}
      {!isAdminRoute && <BackNavigation />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/techalfa-2" element={<Navigate to="/events/techalfa-2-0" replace />} />
        <Route path="/events/:eventId" element={<EventDetails />} />
        <Route path="/techalfa-2" element={<Fest />} />
        <Route path="/opportunities" element={<Opportunities />} />
        <Route path="/team" element={<Team />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/join" element={<Join />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/community" element={<Navigate to="/join" replace />} />
        <Route path="*" element={<main className="wrap page-main"><section className="empty-state"><span className="eyebrow">404</span><h1>We couldn't find that page</h1><p>Try one of the links in the navigation to continue exploring TechAlfa.</p><Link className="btn primary" to="/">Back to home</Link></section></main>} />
      </Routes>
      {!isAdminRoute && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
