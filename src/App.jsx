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
import { AdminContactMessages, AdminDashboard, AdminEvents, AdminJoinApplications, AdminLogin, AdminOpportunities, AdminOpportunityApplications, AdminProtected, AdminStudentReviews, AdminTeams } from "./pages/Admin";
import { AdminGallery, AdminSettings, AdminTeamMembers } from "./pages/AdminSections";
import { AdminToastProvider } from "./AdminToast";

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
      <AdminToastProvider>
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
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminProtected><AdminDashboard /></AdminProtected>} />
        <Route path="/admin/community-applications" element={<AdminProtected><AdminJoinApplications /></AdminProtected>} />
        <Route path="/admin/join-applications" element={<Navigate to="/admin/community-applications" replace />} />
        <Route path="/admin/student-reviews" element={<AdminProtected><AdminStudentReviews /></AdminProtected>} />
        <Route path="/admin/contact-messages" element={<AdminProtected><AdminContactMessages /></AdminProtected>} />
        <Route path="/admin/teams" element={<AdminProtected><AdminTeams /></AdminProtected>} />
        <Route path="/admin/opportunities" element={<AdminProtected><AdminOpportunities /></AdminProtected>} />
        <Route path="/admin/opportunity-applications" element={<AdminProtected><AdminOpportunityApplications /></AdminProtected>} />
        <Route path="/admin/events" element={<AdminProtected><AdminEvents /></AdminProtected>} />
        <Route path="/admin/past-events" element={<AdminProtected><AdminEvents key="past-events" initialFilter="past" pagePath="/admin/past-events" pageTitle="Past Events" /></AdminProtected>} />
        <Route path="/admin/gallery" element={<AdminProtected><AdminGallery /></AdminProtected>} />
        <Route path="/admin/team-members" element={<AdminProtected><AdminTeamMembers /></AdminProtected>} />
        <Route path="/admin/settings" element={<AdminProtected><AdminSettings /></AdminProtected>} />
        <Route path="/community" element={<Navigate to="/join" replace />} />
        <Route path="*" element={<main className="wrap page-main"><section className="empty-state"><span className="eyebrow">404</span><h1>We couldn't find that page</h1><p>Try one of the links in the navigation to continue exploring TechAlfa.</p><Link className="btn primary" to="/">Back to home</Link></section></main>} />
      </Routes>
      </AdminToastProvider>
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
