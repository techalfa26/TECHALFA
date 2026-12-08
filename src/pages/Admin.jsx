import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, NavLink, useNavigate } from "react-router-dom";
import { deleteDocument, deleteStorageFile, firebaseConfigurationError, firebaseEnabled, formatDisplayDate, isAuthorizedAdmin, readCollection, saveDocument, saveDocumentById, sendAdminPasswordReset, signInAdmin, signOutAdmin, updateDocumentStatus, uploadImage, watchAuthState } from "../firebase";
import { isAdminEmail } from "../adminAuthorization";
import { getAdminSignInErrorMessage } from "../adminAuthErrors";
import { dispatchAdminFeedback, getAdminErrorMessage } from "../adminFeedback";
import { logoutAdminSession } from "./adminSession";
import { events as defaultEvents, opportunities as defaultOpportunities } from "../data";

const adminSessionKey = "techalfa-admin-session";

function reportAdminError(error) {
  dispatchAdminFeedback({ phase: "result", message: getAdminErrorMessage(error), type: "error" });
}

const navigation = [
  { path: "/admin/dashboard", label: "Dashboard" },
  { path: "/admin/events", label: "Manage Events" },
  { path: "/admin/past-events", label: "Past Events" },
  { path: "/admin/gallery", label: "Gallery Management" },
  { path: "/admin/team-members", label: "Team Management" },
  { path: "/admin/teams", label: "Teams & Members" },
  { path: "/admin/opportunities", label: "Opportunities" },
  { path: "/admin/opportunity-applications", label: "Opportunity Applications" },
  { path: "/admin/student-reviews", label: "Testimonials" },
  { path: "/admin/community-applications", label: "Community Applications" },
  { path: "/admin/contact-messages", label: "Contact Messages" },
  { path: "/admin/settings", label: "Settings" },
];

function seedCollections() {
  return {
    submissions: [],
    reviews: [],
    contacts: [],
    teams: [],
    opportunities: [],
    opportunityApplications: [],
    events: [],
    galleryImages: [],
    teamMembers: [],
    websiteContent: [],
  };
}

function readJson(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Browser storage may be unavailable, but the admin UI will continue operating with in-memory state.
  }
}

function getData() {
  return seedCollections();
}

function getEventStatus(event) {
  const date = event.eventDate || event.dateISO;
  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return new Date(`${date}T23:59:59`) < new Date() ? "past" : "upcoming";
  }
  return event.status === "past" ? "past" : "upcoming";
}

function mergeDefaultRecords(defaults, records) {
  const recordsById = new Map(records.map((record) => [record.id, record]));
  const defaultIds = new Set(defaults.map((record) => record.id));
  return [
    ...defaults.map((record) => ({ ...record, ...recordsById.get(record.id) })),
    ...records.filter((record) => !defaultIds.has(record.id)),
  ];
}

export function AdminShell({ currentPath, title, subtitle, children, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [theme, setTheme] = useState(() => typeof window !== "undefined" && window.localStorage.getItem("techalfa-theme") === "dark" ? "dark" : "light");
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem("techalfa-theme", theme);
    } catch {
      // Theme persistence is optional.
    }
  }, [theme]);

  function runGlobalSearch(event) {
    event.preventDefault();
    const needle = search.trim().toLowerCase();
    if (!needle) return;
    const match = navigation.find((item) => item.label.toLowerCase().includes(needle));
    if (match) navigate(match.path);
  }

  return (
    <main className="admin-dashboard-page">
      <div className="admin-shell">
        {sidebarOpen && <button type="button" className="admin-sidebar-backdrop" aria-label="Close admin navigation" onClick={() => setSidebarOpen(false)} />}
        <aside className={`admin-sidebar${sidebarOpen ? " is-open" : ""}`}>
          <div className="admin-brand">
            <Link to="/" className="admin-logo">TechAlfa<small>INDIA</small></Link>
          </div>
          <nav className="admin-nav">
            {navigation.map((item) => (
              <NavLink key={item.path} to={item.path} end={item.path === "/admin/dashboard"} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `admin-link ${isActive || currentPath === item.path ? "active" : ""}`}>
                {item.label}
              </NavLink>
            ))}
            <button type="button" className="admin-link logout-link" onClick={onLogout}>Logout</button>
          </nav>
        </aside>

        <section className="admin-content">
          <header className="admin-topbar">
            <button type="button" className="admin-menu-toggle" aria-label="Open admin navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen((open) => !open)}><span /><span /><span /></button>
            <div>
              <span className="eyebrow">{subtitle}</span>
              <h1>{title}</h1>
            </div>
            <form className="admin-global-search" role="search" onSubmit={runGlobalSearch}>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search workspace" aria-label="Search admin workspace" />
            </form>
            <div className="admin-meta">
              <button type="button" className="admin-theme-toggle" aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`} onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}>{theme === "dark" ? "Light" : "Dark"}</button>
              <div className="admin-popover-wrap">
                <button type="button" className="admin-notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}>●</button>
                {notificationsOpen && <div className="admin-popover"><strong>Notifications</strong><p>No unread notifications.</p></div>}
              </div>
              <div className="admin-popover-wrap">
                <button type="button" className="admin-profile-button" aria-expanded={profileOpen} onClick={() => setProfileOpen((open) => !open)}><span>AD</span></button>
                {profileOpen && <div className="admin-popover admin-profile-menu"><strong>Administrator</strong><span>Authorized workspace session</span><button type="button" onClick={() => navigate("/admin/settings")}>Account settings</button><button type="button" onClick={onLogout}>Sign out</button></div>}
              </div>
            </div>
          </header>
          {children}
        </section>
      </div>
    </main>
  );
}

export function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [resetMessage, setResetMessage] = useState("");
  const [resettingPassword, setResettingPassword] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setResetMessage("");
    try {
      const email = form.email.trim().toLowerCase();
      const password = form.password;

      if (!firebaseEnabled) throw new Error(firebaseConfigurationError || "Firebase Authentication is not configured. Add the VITE_FIREBASE_* values before signing in.");
      await signInAdmin(email, password, rememberMe);
      writeJson(adminSessionKey, { authenticated: true });
      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      reportAdminError(error);
      setMessage(getAdminSignInErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    setMessage("");
    setResetMessage("");
    setResettingPassword(true);
    try {
      await sendAdminPasswordReset(form.email);
      setResetMessage("If an account exists for that address, a password reset link will be sent.");
    } catch (error) {
      if (error?.code === "auth/user-not-found") {
        setResetMessage("If an account exists for that address, a password reset link will be sent.");
        return;
      }
      reportAdminError(error);
      setMessage(error?.code === "auth/invalid-email"
        ? "Enter a valid email address to request a reset."
        : error?.code === "auth/too-many-requests"
          ? "Too many reset requests. Wait a moment and try again."
          : error?.code === "auth/network-request-failed"
            ? "The reset service could not be reached. Check your connection and try again."
        : error instanceof Error ? error.message : "Unable to request a password reset.");
    } finally {
      setResettingPassword(false);
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-shell admin-login-shell">
        <div className="admin-login-brand">
          <Link to="/" className="admin-logo">TechAlfa<small>INDIA</small></Link>
          <span className="admin-login-tag">SECURE ADMIN PORTAL</span>
        </div>
        <div className="admin-card auth-card">
          <span className="eyebrow">Welcome back</span>
          <h1>Sign in to your workspace</h1>
          <p className="lead">Use an administrator account to continue.</p>
          <form className="admin-form" onSubmit={submit}>
            <label className="field">Email address<input type="email" autoComplete="username" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} required /></label>
            <label className="field">Password<div className="password-field"><input type={showPassword ? "text" : "password"} autoComplete="current-password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} required /><button type="button" className="password-toggle" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></div></label>
            <div className="admin-login-options">
              <label className="admin-remember"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /> Remember me</label>
              <button type="button" className="text-link" onClick={resetPassword} disabled={resettingPassword}>{resettingPassword ? "Sending reset link…" : "Forgot password?"}</button>
            </div>
            {message && <p className="form-message error" role="alert">{message}</p>}
            {resetMessage && <p className="form-message success" role="status">{resetMessage}</p>}
            <button className="btn primary admin-login-submit" type="submit" disabled={loading}>{loading ? <><span className="admin-spinner" aria-hidden="true" /> Signing in…</> : "Sign in securely"}</button>
          </form>
          <p className="admin-login-footnote">Access is limited to accounts provisioned for administrator access.</p>
        </div>
      </div>
    </main>
  );
}

export function AdminProtected({ children }) {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    const unsubscribe = watchAuthState(async (user) => {
      if (!user) {
        if (active) setSession(false);
        if (active) setChecking(false);
        return;
      }
      try {
        const authorized = await isAuthorizedAdmin(user);
        if (!active) return;
        if (authorized) {
          writeJson(adminSessionKey, { authenticated: true });
          setSession({ authenticated: true });
        } else {
          await signOutAdmin();
          setSession(false);
        }
      } catch {
        if (active) setSession(false);
      } finally {
        if (active) setChecking(false);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (checking) return <main className="admin-dashboard-page"><p className="empty-note">Verifying admin session…</p></main>;
  if (!session) return <Navigate to="/admin/login" replace />;
  return children;
}

export function AdminDashboard() {
  const session = useMemo(() => readJson(adminSessionKey, null), []);
  const [data, setData] = useState(() => getData());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!firebaseEnabled || typeof window === "undefined") return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [submissions, reviews, contacts, teams, opportunities, opportunityApplications, events, galleryImages, teamMembers, websiteContent] = await Promise.all([
          readCollection("communityApplications"),
          readCollection("studentReviews"),
          readCollection("contactMessages"),
          readCollection("teams"),
          readCollection("opportunities"),
          readCollection("opportunityApplications"),
          readCollection("events"),
          readCollection("galleryImages"),
          readCollection("teamMembers"),
          readCollection("websiteContent"),
        ]);
        if (cancelled) return;
        const next = {
          submissions,
          reviews,
          contacts,
          teams,
          opportunities,
          opportunityApplications,
          events,
          galleryImages,
          teamMembers,
          websiteContent,
        };
        setData(next);
        setLoadError("");
      } catch (error) {
        reportAdminError(error);
        setData(getData());
        setLoadError(error instanceof Error ? error.message : "Unable to read dashboard data from Firestore.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  const overview = {
    totalEvents: data.events.length,
    upcomingEvents: data.events.filter((event) => getEventStatus(event) === "upcoming").length,
    pastEvents: data.events.filter((event) => getEventStatus(event) === "past").length,
    totalGalleryImages: data.galleryImages.length,
    totalTeamMembers: data.teamMembers.length + data.teams.reduce((sum, team) => sum + (Array.isArray(team.members) ? team.members.length : 0), 0),
    totalOpportunities: data.opportunities.length,
    websiteContentSections: data.websiteContent.length,
  };

  const cards = [
    { label: "Total Events", value: overview.totalEvents },
    { label: "Upcoming Events", value: overview.upcomingEvents },
    { label: "Past Events", value: overview.pastEvents },
    { label: "Gallery Images", value: overview.totalGalleryImages },
    { label: "Team Members", value: overview.totalTeamMembers },
    { label: "Opportunities", value: overview.totalOpportunities },
    { label: "Website Content Sections", value: overview.websiteContentSections },
  ];

  function logout() {
    logoutAdminSession();
  }

  return (
    <AdminShell currentPath="/admin/dashboard" title="Dashboard" subtitle="Overview" onLogout={logout}>
      {loadError && <p className="form-message error" role="alert">Firestore data could not be loaded: {loadError}</p>}
      {!firebaseEnabled && <p className="form-message error" role="alert">Connect Firebase to display live portal statistics.</p>}
      <div className="admin-card-grid">
        {loading && <div className="admin-card stat-card"><span>Loading dashboard data</span><strong>…</strong></div>}
        {!loading && !loadError && firebaseEnabled && cards.map((card) => (
          <article className="admin-card stat-card" key={card.label}>
            <span>{card.label}</span>
            <strong>{card.value}</strong>
          </article>
        ))}
      </div>

      <div className="admin-panels">
        <article className="admin-card">
          <h2>Recent Join Community Applications</h2>
          {data.submissions.length > 0 ? (
            <ul className="admin-list">
              {data.submissions.slice(0, 5).map((submission) => (
                <li key={submission.id}>
                  <div>
                    <strong>{submission.fullName}</strong>
                    {submission.email && !isAdminEmail(submission.email) && <small>{submission.email}</small>}
                  </div>
                  <span className={`status-badge ${submission.status || "new"}`}>{submission.status || "new"}</span>
                </li>
              ))}
            </ul>
          ) : <p className="empty-note">No submissions yet.</p>}
        </article>

        <article className="admin-card">
          <h2>Pending Student Reviews</h2>
          {data.reviews.filter((review) => review.status === "pending").length > 0 ? (
            <ul className="admin-list">
              {data.reviews.filter((review) => review.status === "pending").slice(0, 5).map((review) => (
                <li key={review.id}>
                  <div>
                    <strong>{review.name}</strong>
                    <small>{review.college}</small>
                  </div>
                  <span className="status-badge pending">pending</span>
                </li>
              ))}
            </ul>
          ) : <p className="empty-note">No pending student reviews.</p>}
        </article>
      </div>

      <div className="admin-panels">
        <article className="admin-card">
          <h2>Recent Contact Messages</h2>
          {data.contacts.length > 0 ? (
            <ul className="admin-list">
              {data.contacts.slice(0, 5).map((contact) => (
                <li key={contact.id}>
                  <div>
                    <strong>{contact.name}</strong>
                    <small>{contact.subject || "No subject"}</small>
                  </div>
                  <span className={`status-badge ${contact.status || "unread"}`}>{contact.status || "unread"}</span>
                </li>
              ))}
            </ul>
          ) : <p className="empty-note">No messages received.</p>}
        </article>

        <article className="admin-card">
          <h2>Recent Opportunity Applications</h2>
          {data.opportunityApplications.length > 0 ? (
            <ul className="admin-list">
              {data.opportunityApplications.slice(0, 5).map((application) => (
                <li key={application.id}>
                  <div>
                    <strong>{application.applicantName}</strong>
                    <small>{application.opportunityTitle}</small>
                  </div>
                  <span className={`status-badge ${String(application.status).toLowerCase()}`}>{application.status}</span>
                </li>
              ))}
            </ul>
          ) : <p className="empty-note">No opportunity applications yet.</p>}
        </article>
      </div>
    </AdminShell>
  );
}

function AdminListPage({ title, subtitle, currentPath, data, onStatusChange, onDelete, statuses, searchFields, renderItem, emptyText, defaultStatus, loadError, toolbarAction, header }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(defaultStatus || "all");
  const session = useMemo(() => readJson(adminSessionKey, null), []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  const visibleItems = (Array.isArray(data) ? data : []).filter((item) => {
    const matchesFilter = filter === "all" || (item.status || "new") === filter;
    const haystack = searchFields(item).join(" ").toLowerCase();
    const matchesQuery = !query || haystack.includes(query.toLowerCase());
    return matchesFilter && matchesQuery;
  });

  function logout() {
    logoutAdminSession();
  }

  return (
    <AdminShell currentPath={currentPath} title={title} subtitle={subtitle} onLogout={logout}>
      <div className="admin-toolbar">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search..." aria-label="Search" />
        <div className="filter-chip-row">
          {statuses.map((status) => (
            <button key={status.value} type="button" className={`filter-chip ${filter === status.value ? "selected" : ""}`} onClick={() => setFilter(status.value)}>{status.label}</button>
          ))}
        </div>
        {toolbarAction}
      </div>
      {header}
      {loadError && <p className="form-message error" role="alert">Firestore data could not be loaded: {loadError}</p>}

      <div className="admin-card admin-table-card">
        {visibleItems.length > 0 ? (
          <div className="admin-table-wrap">
            {visibleItems.map((item) => renderItem({ item, onStatusChange, onDelete }))}
          </div>
        ) : <p className="empty-note">{emptyText}</p>}
      </div>
    </AdminShell>
  );
}

export function AdminJoinApplications() {
  const [submissions, setSubmissions] = useState(() => getData().submissions);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const session = useMemo(() => readJson(adminSessionKey, null), []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const items = await readCollection("communityApplications");
        if (!cancelled) setSubmissions(items);
        if (!cancelled) setLoadError("");
      } catch (error) {
        reportAdminError(error);
        if (!cancelled) setSubmissions([]);
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to read community applications.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  async function updateStatus(id, status) {
    try {
      await updateDocumentStatus("communityApplications", id, { status });
      setSubmissions((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function remove(id) {
    const confirmed = window.confirm("Delete this application?");
    if (!confirmed) return;
    try {
      await deleteDocument("communityApplications", id);
      setSubmissions((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      reportAdminError(error);
    }
  }

  return (
    <AdminListPage
      title="Join Community Applications"
      subtitle="Applications"
      currentPath="/admin/community-applications"
      data={submissions}
      statuses={[{ value: "all", label: "All" }, { value: "new", label: "New" }, { value: "reviewed", label: "Reviewed" }, { value: "accepted", label: "Accepted" }, { value: "rejected", label: "Rejected" }]}
      searchFields={(item) => [item.fullName, item.email, item.college, item.courseYear, item.status || "new"]}
      defaultStatus="all"
      emptyText={loading ? "Loading community applications…" : "No community applications found."}
      loadError={loadError}
      renderItem={({ item, onStatusChange, onDelete }) => (
        <div className="admin-record" key={item.id}>
          <div>
            <strong>{item.fullName}</strong>
            <small>{[item.email && !isAdminEmail(item.email) ? item.email : "", item.college].filter(Boolean).join(" · ")}</small>
            <small>{item.courseYear}</small>
          </div>
          <div className="admin-record-meta">
            <select value={item.status || "new"} onChange={(event) => onStatusChange(item.id, event.target.value)}>
              <option value="new">New</option>
              <option value="reviewed">Reviewed</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
            <button type="button" className="btn secondary" onClick={() => onDelete(item.id)}>Delete</button>
          </div>
        </div>
      )}
      onStatusChange={updateStatus}
      onDelete={remove}
    />
  );
}

export function AdminStudentReviews() {
  const [reviews, setReviews] = useState(() => getData().reviews);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const session = useMemo(() => readJson(adminSessionKey, null), []);
  const [formOpen, setFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [reviewForm, setReviewForm] = useState({ name: "", college: "", role: "", review: "", rating: "" });
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    if (!firebaseEnabled) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const items = await readCollection("studentReviews");
        if (!cancelled) setReviews(items);
        if (!cancelled) setLoadError("");
      } catch (error) {
        reportAdminError(error);
        if (!cancelled) setReviews([]);
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to read student reviews.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  async function updateStatus(id, status) {
    try {
      await updateDocumentStatus("studentReviews", id, { status });
      setReviews((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function removeReview(id) {
    if (!window.confirm("Delete this review?")) return;
    try {
      await deleteDocument("studentReviews", id);
      setReviews((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      reportAdminError(error);
    }
  }

  function editReview(item) {
    setEditingReview(item);
    setReviewForm({ name: item.name || "", college: item.college || "", role: item.role || "", review: item.review || "", rating: item.rating || "" });
    setPhoto(null);
    setFormOpen(true);
    setActionError("");
  }

  function resetReviewForm() {
    setEditingReview(null);
    setReviewForm({ name: "", college: "", role: "", review: "", rating: "" });
    setPhoto(null);
    setFormOpen(false);
  }

  async function saveReview(event) {
    event.preventDefault();
    setSaving(true);
    setActionError("");
    let uploadedPath = "";
    let saved = false;
    try {
      let image = editingReview?.image || "";
      let imageStoragePath = editingReview?.imageStoragePath || "";
      if (photo) {
        const uploaded = await uploadImage(photo, "testimonials");
        image = uploaded.url;
        imageStoragePath = uploaded.path;
        uploadedPath = uploaded.path;
      }
      const payload = {
        name: reviewForm.name.trim(),
        college: reviewForm.college.trim(),
        role: reviewForm.role.trim(),
        review: reviewForm.review.trim(),
        rating: reviewForm.rating.trim(),
        image,
        imageStoragePath,
        status: editingReview?.status || "approved",
      };
      if (!payload.name || !payload.review) throw new Error("Enter the student name and experience.");
      if (editingReview) {
        await updateDocumentStatus("studentReviews", editingReview.id, payload);
        saved = true;
        setReviews((current) => current.map((item) => item.id === editingReview.id ? { ...item, ...payload } : item));
        if (photo && editingReview.imageStoragePath) await deleteStorageFile(editingReview.imageStoragePath);
      } else {
        const created = await saveDocument("studentReviews", payload);
        saved = true;
        setReviews((current) => [created, ...current]);
      }
      resetReviewForm();
    } catch (error) {
      reportAdminError(error);
      let cleanupMessage = "";
      if (uploadedPath && !saved) {
        try {
          await deleteStorageFile(uploadedPath);
        } catch {
          cleanupMessage = " The uploaded image could not be cleaned up.";
        }
      }
      const errorMessage = error instanceof Error ? error.message : "Unable to save this experience.";
      setActionError(`${errorMessage}${cleanupMessage}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminListPage
      title="Student Reviews"
      subtitle="Moderation"
      currentPath="/admin/student-reviews"
      data={reviews}
      statuses={[{ value: "all", label: "All" }, { value: "pending", label: "Pending" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }]}
      searchFields={(item) => [item.name, item.college, item.role, item.review, item.status || "pending"]}
      defaultStatus="all"
      emptyText={loading ? "Loading reviews…" : "No reviews found."}
      loadError={loadError}
      toolbarAction={<button type="button" className="btn primary" onClick={() => { resetReviewForm(); setFormOpen(true); }}>Add experience</button>}
      header={formOpen && (
        <form className="admin-card admin-edit-form" onSubmit={saveReview}>
          <div className="admin-section-heading"><div><h2>{editingReview ? "Edit student experience" : "Add a student experience"}</h2><p>New admin-created experiences are published after saving.</p></div><button type="button" className="btn secondary" onClick={resetReviewForm}>Cancel</button></div>
          {actionError && <p className="form-message error" role="alert">{actionError}</p>}
          <div className="admin-form-grid">
            <label className="field">Student name<input value={reviewForm.name} onChange={(event) => setReviewForm((current) => ({ ...current, name: event.target.value }))} maxLength={100} required /></label>
            <label className="field">College / organization<input value={reviewForm.college} onChange={(event) => setReviewForm((current) => ({ ...current, college: event.target.value }))} maxLength={160} /></label>
            <label className="field">Role<input value={reviewForm.role} onChange={(event) => setReviewForm((current) => ({ ...current, role: event.target.value }))} maxLength={100} /></label>
            <label className="field">Rating<input type="number" min="1" max="5" value={reviewForm.rating} onChange={(event) => setReviewForm((current) => ({ ...current, rating: event.target.value }))} /></label>
            <label className="field">Photo<input type="file" accept="image/*" onChange={(event) => setPhoto(event.target.files?.[0] || null)} /></label>
          </div>
          <label className="field">Experience<textarea value={reviewForm.review} onChange={(event) => setReviewForm((current) => ({ ...current, review: event.target.value }))} rows={4} maxLength={3000} required /></label>
          <button className="btn primary" type="submit" disabled={saving || !firebaseEnabled}>{saving ? "Saving…" : "Save experience"}</button>
        </form>
      )}
      renderItem={({ item, onStatusChange, onDelete }) => (
        <div className="admin-record" key={item.id}>
          <div>
            <strong>{item.name}</strong>
            {item.college && <small>{item.college}</small>}
            {item.role && <small>{item.role}</small>}
            {item.rating && <small>Rating: {item.rating} / 5</small>}
            <small>Submitted: {formatDisplayDate(item.createdAt ?? item.submittedAt)}</small>
            <details>
              <summary>Open full review</summary>
              <p>{item.review}</p>
            </details>
          </div>
          <div className="admin-record-meta">
            <span className={`status-badge ${item.status || "pending"}`}>{item.status || "pending"}</span>
            <div className="button-set">
              <button type="button" className="btn secondary" onClick={() => editReview(item)}>Edit</button>
              {(item.status || "pending") === "pending" && <>
                <button type="button" className="btn secondary" onClick={() => onStatusChange(item.id, "approved")}>Approve</button>
                <button type="button" className="btn secondary" onClick={() => onStatusChange(item.id, "rejected")}>Reject</button>
              </>}
              <button type="button" className="btn secondary" onClick={() => onDelete(item.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
      onStatusChange={updateStatus}
      onDelete={removeReview}
    />
  );
}

export function AdminContactMessages() {
  const [contacts, setContacts] = useState(() => getData().contacts);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const session = useMemo(() => readJson(adminSessionKey, null), []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const items = await readCollection("contactMessages");
        if (!cancelled) setContacts(items);
        if (!cancelled) setLoadError("");
      } catch (error) {
        reportAdminError(error);
        if (!cancelled) setContacts([]);
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to read contact messages.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  async function toggleStatus(id, nextStatus) {
    try {
      await updateDocumentStatus("contactMessages", id, { status: nextStatus });
      setContacts((current) => current.map((item) => item.id === id ? { ...item, status: nextStatus } : item));
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function remove(id) {
    const confirmed = window.confirm("Delete this message?");
    if (!confirmed) return;
    try {
      await deleteDocument("contactMessages", id);
      setContacts((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      reportAdminError(error);
    }
  }

  return (
    <AdminListPage
      title="Contact Messages"
      subtitle="Messages"
      currentPath="/admin/contact-messages"
      data={contacts}
      statuses={[{ value: "all", label: "All" }, { value: "unread", label: "Unread" }, { value: "read", label: "Read" }]}
      searchFields={(item) => [item.name, item.email, item.subject, item.message, item.status || "unread"]}
      defaultStatus="all"
      emptyText={loading ? "Loading contact messages…" : "No contact messages found."}
      loadError={loadError}
      renderItem={({ item, onStatusChange, onDelete }) => (
        <div className="admin-record" key={item.id}>
          <div>
            <strong>{item.name}</strong>
            {item.email && !isAdminEmail(item.email) && <small>{item.email}</small>}
            <small>{item.subject}</small>
            <small>{item.message}</small>
          </div>
          <div className="admin-record-meta">
            <span className={`status-badge ${item.status || "unread"}`}>{item.status || "unread"}</span>
            <div className="button-set">
              <button type="button" className="btn secondary" onClick={() => onStatusChange(item.id, item.status === "read" ? "unread" : "read")}>{item.status === "read" ? "Mark unread" : "Mark read"}</button>
              <button type="button" className="btn secondary" onClick={() => onDelete(item.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
      onStatusChange={toggleStatus}
      onDelete={remove}
    />
  );
}

export function AdminTeams() {
  const [teams, setTeams] = useState(() => getData().teams);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const session = useMemo(() => readJson(adminSessionKey, null), []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const items = await readCollection("teams");
        if (!cancelled) setTeams(items);
        if (!cancelled) setLoadError("");
      } catch (error) {
        reportAdminError(error);
        if (!cancelled) setTeams([]);
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to read teams.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  async function addTeam() {
    const name = window.prompt("Team name:");
    if (!name) return;
    try {
      const item = await saveDocument("teams", { name: name.trim(), leader: "Unassigned", members: [] });
      setTeams((current) => [...current, item]);
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function editTeam(team) {
    const name = window.prompt("Team name:", team.name || "");
    if (name === null) return;
    const leader = window.prompt("Team leader:", team.leader || "");
    if (leader === null) return;
    const changes = { name: name.trim(), leader: leader.trim() };
    try {
      await updateDocumentStatus("teams", team.id, changes);
      setTeams((current) => current.map((item) => item.id === team.id ? { ...item, ...changes } : item));
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function addMember(team) {
    const name = window.prompt("Member name:");
    if (!name) return;
    const position = window.prompt("Member role:", "Member");
    if (position === null) return;
    const members = [...(Array.isArray(team.members) ? team.members : []), { name: name.trim(), position: position.trim() }];
    try {
      await updateDocumentStatus("teams", team.id, { members });
      setTeams((current) => current.map((item) => item.id === team.id ? { ...item, members } : item));
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function removeMember(team, memberIndex) {
    const members = team.members.filter((_, index) => index !== memberIndex);
    try {
      await updateDocumentStatus("teams", team.id, { members });
      setTeams((current) => current.map((item) => item.id === team.id ? { ...item, members } : item));
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function removeTeam(team) {
    if (!window.confirm(`Delete ${team.name}?`)) return;
    try {
      await deleteDocument("teams", team.id);
      setTeams((current) => current.filter((item) => item.id !== team.id));
    } catch (error) {
      reportAdminError(error);
    }
  }

  const visibleTeams = teams.filter((team) => `${team.name} ${team.leader}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <AdminShell currentPath="/admin/teams" title="Teams & Members" subtitle="People" onLogout={logoutAdminSession}>
      <div className="admin-toolbar">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search teams..." aria-label="Search teams" />
        <button type="button" className="btn primary" onClick={addTeam}>Add team</button>
        {loading && <span className="empty-note">Loading teams…</span>}
      </div>
      {loadError && <p className="form-message error" role="alert">Firestore data could not be loaded: {loadError}</p>}
      <div className="admin-card-grid admin-team-grid">
        {visibleTeams.map((team) => (
          <article className="admin-card team-card" key={team.id}>
            <div className="team-card-header">
              <h3>{team.name}</h3>
              <span className="status-badge">{team.members?.length || 0} members</span>
            </div>
            <p><strong>Team leader:</strong> {team.leader || "Unassigned"}</p>
            <ul className="team-members-list">
              {(Array.isArray(team.members) ? team.members : []).map((member, index) => (
                <li key={`${team.id}-${member.name}-${index}`}><span>{member.name} — {member.position || "Member"}</span><button type="button" className="text-link" onClick={() => removeMember(team, index)}>Remove</button></li>
              ))}
            </ul>
            <div className="button-set admin-card-actions">
              <button type="button" className="btn secondary" onClick={() => addMember(team)}>Add member</button>
              <button type="button" className="btn secondary" onClick={() => editTeam(team)}>Edit</button>
              <button type="button" className="btn secondary" onClick={() => removeTeam(team)}>Delete</button>
            </div>
          </article>
        ))}
        {!loading && visibleTeams.length === 0 && <p className="empty-note">No teams found in Firestore.</p>}
      </div>
    </AdminShell>
  );
}

export function AdminOpportunities() {
  const [opportunities, setOpportunities] = useState(() => defaultOpportunities);
  const storedOpportunityIds = useRef(new Set());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState(null);
  const [opportunityForm, setOpportunityForm] = useState({ title: "", category: "COMMUNITY", deadline: "", description: "", applicationLink: "/join" });
  const [savingOpportunity, setSavingOpportunity] = useState(false);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const session = useMemo(() => readJson(adminSessionKey, null), []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const items = await readCollection("opportunities");
        if (!cancelled) {
          storedOpportunityIds.current = new Set(items.map((item) => item.id));
          setOpportunities(mergeDefaultRecords(defaultOpportunities, items));
        }
        if (!cancelled) setLoadError("");
      } catch (error) {
        reportAdminError(error);
        if (!cancelled) setOpportunities([]);
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to read opportunities.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  async function togglePublished(id) {
    const activeItem = opportunities.find((item) => item.id === id);
    const published = activeItem?.published === false;
    setActionError("");
    setMessage("");
    try {
      if (storedOpportunityIds.current.has(id)) {
        await updateDocumentStatus("opportunities", id, { published });
      } else {
        await saveDocumentById("opportunities", id, { published });
        storedOpportunityIds.current.add(id);
      }
      setOpportunities((current) => current.map((item) => item.id === id ? { ...item, published } : item));
      setMessage(published ? "Opportunity published." : "Opportunity unpublished.");
    } catch (error) {
      reportAdminError(error);
      setActionError(error instanceof Error ? error.message : "Unable to update this opportunity.");
    }
  }

  function resetOpportunityForm() {
    setEditingOpportunity(null);
    setOpportunityForm({ title: "", category: "COMMUNITY", deadline: "", description: "", applicationLink: "/join" });
    setFormOpen(false);
    setActionError("");
  }

  function startOpportunity(item = null) {
    setEditingOpportunity(item);
    setOpportunityForm(item
      ? { title: item.title || "", category: item.category || "COMMUNITY", deadline: item.deadline || "", description: item.description || "", applicationLink: item.applicationLink || "/join" }
      : { title: "", category: "COMMUNITY", deadline: "", description: "", applicationLink: "/join" });
    setFormOpen(true);
    setActionError("");
  }

  async function saveOpportunity(event) {
    event.preventDefault();
    setSavingOpportunity(true);
    setActionError("");
    setMessage("");
    const payload = {
      title: opportunityForm.title.trim(),
      category: opportunityForm.category.trim(),
      deadline: opportunityForm.deadline.trim(),
      description: opportunityForm.description.trim(),
      applicationLink: opportunityForm.applicationLink.trim() || "/join",
    };
    try {
      if (!payload.title || !payload.category || !payload.description) throw new Error("Enter a title, category, and description.");
      if (editingOpportunity) {
        if (storedOpportunityIds.current.has(editingOpportunity.id)) {
          await updateDocumentStatus("opportunities", editingOpportunity.id, payload);
        } else {
          await saveDocumentById("opportunities", editingOpportunity.id, payload);
          storedOpportunityIds.current.add(editingOpportunity.id);
        }
        setOpportunities((current) => current.map((entry) => entry.id === editingOpportunity.id ? { ...entry, ...payload } : entry));
      } else {
        const created = await saveDocument("opportunities", { ...payload, published: true });
        storedOpportunityIds.current.add(created.id);
        setOpportunities((current) => [...current, created]);
      }
      resetOpportunityForm();
      setMessage(editingOpportunity ? "Opportunity updated." : "Opportunity added.");
    } catch (error) {
      reportAdminError(error);
      setActionError(error instanceof Error ? error.message : "Unable to save this opportunity.");
    } finally {
      setSavingOpportunity(false);
    }
  }

  async function removeOpportunity(item) {
    if (!window.confirm(`Delete ${item.title}?`)) return;
    setActionError("");
    setMessage("");
    try {
      if (defaultOpportunities.some((entry) => entry.id === item.id)) {
        await saveDocumentById("opportunities", item.id, { published: false });
        storedOpportunityIds.current.add(item.id);
        setOpportunities((current) => current.map((entry) => entry.id === item.id ? { ...entry, published: false } : entry));
        setMessage("Opportunity unpublished.");
        return;
      }
      await deleteDocument("opportunities", item.id);
      setOpportunities((current) => current.filter((entry) => entry.id !== item.id));
      setMessage("Opportunity deleted.");
    } catch (error) {
      reportAdminError(error);
      setActionError(error instanceof Error ? error.message : "Unable to delete this opportunity.");
    }
  }

  const visibleOpportunities = opportunities.filter((item) => {
    const matchesText = `${item.title} ${item.category} ${item.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "all" || (filter === "published" ? item.published !== false : item.published === false);
    return matchesText && matchesFilter;
  });

  return (
    <AdminShell currentPath="/admin/opportunities" title="Opportunities" subtitle="Management" onLogout={logoutAdminSession}>
      <div className="admin-toolbar">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search opportunities..." aria-label="Search opportunities" />
        <div className="filter-chip-row">
          {["all", "published", "unpublished"].map((value) => <button key={value} type="button" className={`filter-chip ${filter === value ? "selected" : ""}`} onClick={() => setFilter(value)}>{value}</button>)}
        </div>
        <button type="button" className="btn primary" onClick={() => startOpportunity()}>Add opportunity</button>
        {loading && <span className="empty-note">Loading opportunities…</span>}
      </div>
      {loadError && <p className="form-message error" role="alert">Firestore data could not be loaded: {loadError}</p>}
      {actionError && <p className="form-message error" role="alert">{actionError}</p>}
      {message && <p className="form-message success" role="status">{message}</p>}
      {formOpen && (
        <form className="admin-card admin-edit-form" onSubmit={saveOpportunity}>
          <div className="admin-section-heading"><div><h2>{editingOpportunity ? "Edit opportunity" : "Add opportunity"}</h2><p>Published opportunities appear on the public Opportunities page.</p></div><button type="button" className="btn secondary" onClick={resetOpportunityForm}>Cancel</button></div>
          {actionError && <p className="form-message error" role="alert">{actionError}</p>}
          <div className="admin-form-grid">
            <label className="field">Title<input value={opportunityForm.title} onChange={(event) => setOpportunityForm((current) => ({ ...current, title: event.target.value }))} maxLength={160} required /></label>
            <label className="field">Category<input value={opportunityForm.category} onChange={(event) => setOpportunityForm((current) => ({ ...current, category: event.target.value }))} maxLength={80} required /></label>
            <label className="field">Deadline<input value={opportunityForm.deadline} onChange={(event) => setOpportunityForm((current) => ({ ...current, deadline: event.target.value }))} maxLength={100} placeholder="30 November 2026" /></label>
            <label className="field">Application link<input value={opportunityForm.applicationLink} onChange={(event) => setOpportunityForm((current) => ({ ...current, applicationLink: event.target.value }))} placeholder="/join or https://" /></label>
          </div>
          <label className="field">Description<textarea value={opportunityForm.description} onChange={(event) => setOpportunityForm((current) => ({ ...current, description: event.target.value }))} rows={4} maxLength={3000} required /></label>
          <button className="btn primary" type="submit" disabled={savingOpportunity || !firebaseEnabled}>{savingOpportunity ? "Saving…" : "Save opportunity"}</button>
        </form>
      )}
      <div className="admin-card-grid admin-opportunity-grid">
        {visibleOpportunities.map((item) => (
          <article className="admin-card opportunity-admin-card" key={item.id}>
            <div className="opportunity-card-header">
              <span className="tag">{item.category}</span>
              <span className={`status-badge ${item.published === false ? "rejected" : "accepted"}`}>{item.published === false ? "Unpublished" : "Published"}</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <small>Deadline: {item.deadline}</small>
            <div className="button-set">
              <button type="button" className="btn secondary" onClick={() => togglePublished(item.id)}>{item.published === false ? "Publish" : "Unpublish"}</button>
              <button type="button" className="btn secondary" onClick={() => startOpportunity(item)}>Edit</button>
              <button type="button" className="btn secondary" onClick={() => removeOpportunity(item)}>Delete</button>
            </div>
          </article>
        ))}
        {!loading && visibleOpportunities.length === 0 && <p className="empty-note">No opportunities found in Firestore.</p>}
      </div>
    </AdminShell>
  );
}

export function AdminOpportunityApplications() {
  const [applications, setApplications] = useState(() => getData().opportunityApplications);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const session = useMemo(() => readJson(adminSessionKey, null), []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const items = await readCollection("opportunityApplications");
        if (!cancelled) setApplications(items);
        if (!cancelled) setLoadError("");
      } catch (error) {
        reportAdminError(error);
        if (!cancelled) setApplications([]);
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to read opportunity applications.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  async function updateStatus(id, status) {
    try {
      await updateDocumentStatus("opportunityApplications", id, { status });
      setApplications((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    } catch (error) {
      reportAdminError(error);
    }
  }

  async function removeApplication(id) {
    if (!window.confirm("Delete this opportunity application?")) return;
    try {
      await deleteDocument("opportunityApplications", id);
      setApplications((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      reportAdminError(error);
    }
  }

  const visibleApplications = applications.filter((application) => {
    const matchesText = `${application.applicantName} ${application.email} ${application.opportunityTitle}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (filter === "all" || (application.status || "New").toLowerCase() === filter.toLowerCase());
  });

  return (
    <AdminShell currentPath="/admin/opportunity-applications" title="Opportunity Applications" subtitle="Applications" onLogout={logoutAdminSession}>
      <div className="admin-toolbar">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search applications..." aria-label="Search opportunity applications" />
        <div className="filter-chip-row">
          {["all", "New", "Reviewed", "Accepted", "Rejected"].map((value) => <button key={value} type="button" className={`filter-chip ${filter.toLowerCase() === value.toLowerCase() ? "selected" : ""}`} onClick={() => setFilter(value)}>{value}</button>)}
        </div>
        <span className="empty-note">{loading ? "Loading applications…" : "Track all opportunity applications."}</span>
      </div>
      {loadError && <p className="form-message error" role="alert">Firestore data could not be loaded: {loadError}</p>}
      <div className="admin-card-grid">
        {visibleApplications.map((application) => (
          <article className="admin-card" key={application.id}>
            <h3>{application.applicantName}</h3>
            <p>{application.opportunityTitle}</p>
            {application.email && !isAdminEmail(application.email) && <small>{application.email}</small>}
            <div className="button-set">
              <select value={application.status || "New"} onChange={(event) => updateStatus(application.id, event.target.value)}>
                <option value="New">New</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Accepted">Accepted</option>
                <option value="Rejected">Rejected</option>
              </select>
              <button type="button" className="btn secondary" onClick={() => removeApplication(application.id)}>Delete</button>
            </div>
          </article>
        ))}
        {!loading && visibleApplications.length === 0 && <p className="empty-note">No opportunity applications found.</p>}
      </div>
    </AdminShell>
  );
}

export function AdminEvents({ initialFilter = "all", pagePath = "/admin/events", pageTitle = "Events" }) {
  const [eventData, setEventData] = useState(() => defaultEvents);
  const storedEventIds = useRef(new Set());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [form, setForm] = useState({ title: "", date: "", category: "", venue: "", mode: "In person", description: "", registrationUrl: "" });
  const [time, setTime] = useState("");
  const [editingEvent, setEditingEvent] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const imagePreview = useMemo(() => imageFile ? URL.createObjectURL(imageFile) : "", [imageFile]);

  useEffect(() => () => { if (imagePreview) URL.revokeObjectURL(imagePreview); }, [imagePreview]);
  const session = useMemo(() => readJson(adminSessionKey, null), []);

  useEffect(() => {
    if (!firebaseEnabled) return;
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const items = await readCollection("events");
        if (!cancelled) {
          storedEventIds.current = new Set(items.map((item) => item.id));
          setEventData(mergeDefaultRecords(defaultEvents, items));
        }
        if (!cancelled) setLoadError("");
      } catch (error) {
        reportAdminError(error);
        if (!cancelled) setEventData([]);
        if (!cancelled) setLoadError(error instanceof Error ? error.message : "Unable to read events.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!session?.authenticated) return <Navigate to="/admin/login" replace />;

  async function editEvent(event) {
    const date = event.eventDate || event.dateISO || "";
    setEditingEvent(event);
    setImageFile(null);
    setForm({
      title: event.title || "",
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "",
      category: event.category || "",
      venue: event.details?.venue || event.venue || "",
      mode: event.mode || "",
      description: event.description || "",
      registrationUrl: event.details?.registrationUrl || event.registrationUrl || "",
    });
    setTime(event.details?.time || "");
    setActionError("");
  }

  function resetEventForm() {
    setEditingEvent(null);
    setImageFile(null);
    setTime("");
    setForm({ title: "", date: "", category: "", venue: "", mode: "In person", description: "", registrationUrl: "" });
  }

  async function saveEvent(event) {
    event.preventDefault();
    setSaving(true);
    setActionError("");
    setMessage("");
    let uploadedPath = "";
    let saved = false;
    try {
      let image = editingEvent?.image || "";
      let imageStoragePath = editingEvent?.imageStoragePath || "";
      if (imageFile) {
        const uploaded = await uploadImage(imageFile, "events");
        image = uploaded.url;
        imageStoragePath = uploaded.path;
        uploadedPath = uploaded.path;
      }
      const eventDate = new Date(`${form.date}T12:00:00`);
      const displayDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "long" }).format(eventDate);
      const payload = {
        title: form.title.trim(),
        date: displayDate,
        eventDate: form.date,
        dateISO: form.date,
        category: form.category.trim(),
        description: form.description.trim(),
        venue: form.venue.trim(),
        image,
        imageStoragePath,
        mode: form.mode.trim(),
        details: { ...(editingEvent?.details || {}), description: form.description.trim(), venue: form.venue.trim(), time: time.trim(), registrationUrl: form.registrationUrl.trim() },
        published: true,
        status: eventDate.getTime() < new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00`).getTime() ? "past" : "upcoming",
      };
      if (!payload.title || !payload.category || !payload.description) throw new Error("Complete the event title, category, and description.");
      if (editingEvent) {
        if (storedEventIds.current.has(editingEvent.id)) {
          await updateDocumentStatus("events", editingEvent.id, payload);
        } else {
          await saveDocumentById("events", editingEvent.id, payload);
          storedEventIds.current.add(editingEvent.id);
        }
        setEventData((current) => current.map((item) => item.id === editingEvent.id ? { ...item, ...payload } : item));
      } else {
        const created = await saveDocument("events", payload);
        storedEventIds.current.add(created.id);
        setEventData((current) => [...current, created]);
      }
      saved = true;
      setMessage(editingEvent ? "Event updated." : "Event created.");
      if (imageFile && editingEvent?.imageStoragePath) {
        try {
          await deleteStorageFile(editingEvent.imageStoragePath);
        } catch {
          setMessage("Event saved, but the previous image could not be removed from Storage.");
        }
      }
      resetEventForm();
    } catch (error) {
      reportAdminError(error);
      let cleanupMessage = "";
      if (uploadedPath && !saved) {
        try {
          await deleteStorageFile(uploadedPath);
        } catch {
          cleanupMessage = " The uploaded image could not be cleaned up; remove it from Firebase Storage if needed.";
        }
      }
      const errorMessage = error instanceof Error ? error.message : "Unable to save this event.";
      setActionError(`${errorMessage}${cleanupMessage}`);
    } finally {
      setSaving(false);
    }
  }

  async function removeEvent(event) {
    if (!window.confirm(`Delete ${event.title}?`)) return;
    setActionError("");
    setMessage("");
    try {
      if (defaultEvents.some((entry) => entry.id === event.id)) {
        await saveDocumentById("events", event.id, { published: false });
        storedEventIds.current.add(event.id);
        setEventData((current) => current.map((item) => item.id === event.id ? { ...item, published: false } : item));
        setMessage("Event unpublished.");
        return;
      }
      await deleteDocument("events", event.id);
      setEventData((current) => current.filter((item) => item.id !== event.id));
      if (event.imageStoragePath) await deleteStorageFile(event.imageStoragePath);
      setMessage("Event deleted.");
    } catch (error) {
      reportAdminError(error);
      setActionError(error instanceof Error ? error.message : "Unable to delete this event.");
    }
  }

  async function publishEvent(event) {
    setActionError("");
    setMessage("");
    try {
      await saveDocumentById("events", event.id, { published: true });
      storedEventIds.current.add(event.id);
      setEventData((current) => current.map((item) => item.id === event.id ? { ...item, published: true } : item));
      setMessage("Event published.");
    } catch (error) {
      reportAdminError(error);
      setActionError(error instanceof Error ? error.message : "Unable to publish this event.");
    }
  }

  const visibleEvents = eventData.filter((event) => {
    const matchesText = `${event.title} ${event.date} ${event.category} ${event.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesText && (filter === "all" || getEventStatus(event) === filter);
  });

  return (
    <AdminShell currentPath={pagePath} title={pageTitle} subtitle="Schedule" onLogout={logoutAdminSession}>
      <div className="admin-toolbar">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search events..." aria-label="Search events" />
        <div className="filter-chip-row">
          {["all", "upcoming", "past"].map((value) => <button key={value} type="button" className={`filter-chip ${filter === value ? "selected" : ""}`} onClick={() => setFilter(value)}>{value}</button>)}
        </div>
        <button type="button" className="btn primary" onClick={() => { resetEventForm(); document.getElementById("admin-event-form")?.scrollIntoView({ behavior: "smooth" }); }}>Add event</button>
        {loading && <span className="empty-note">Loading events…</span>}
      </div>
      {loadError && <p className="form-message error" role="alert">Firestore data could not be loaded: {loadError}</p>}
      {actionError && <p className="form-message error" role="alert">{actionError}</p>}
      {message && <p className="form-message success" role="status">{message}</p>}
      <form className="admin-card admin-edit-form" id="admin-event-form" onSubmit={saveEvent}>
        <div className="admin-section-heading"><div><h2>{editingEvent ? "Edit event" : "Add an event"}</h2><p>Event status is classified automatically from its date.</p></div>{editingEvent && <button type="button" className="btn secondary" onClick={resetEventForm}>Cancel</button>}</div>
        <div className="admin-form-grid">
          <label className="field">Event title<input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} maxLength={160} required /></label>
          <label className="field">Date<input type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} required /></label>
          <label className="field">Category<input value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} maxLength={80} required /></label>
          <label className="field">Venue<input value={form.venue} onChange={(event) => setForm((current) => ({ ...current, venue: event.target.value }))} maxLength={160} /></label>
          <label className="field">Format<input value={form.mode} onChange={(event) => setForm((current) => ({ ...current, mode: event.target.value }))} maxLength={100} /></label>
          <label className="field">Event time<input value={time} onChange={(event) => setTime(event.target.value)} maxLength={100} /></label>
          <label className="field">Registration link<input type="url" value={form.registrationUrl} onChange={(event) => setForm((current) => ({ ...current, registrationUrl: event.target.value }))} placeholder="https://" /></label>
          <label className="field">Event banner<input type="file" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] || null)} /></label>
        </div>
        {(imagePreview || (editingEvent?.image && !imageFile)) && <img className="admin-event-preview" src={imagePreview || editingEvent.image} alt="Event banner preview" />}
        <label className="field">Description<textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows={4} maxLength={3000} required /></label>
        <div className="button-set"><button className="btn primary" type="submit" disabled={saving || !firebaseEnabled}>{saving ? "Saving…" : editingEvent ? "Save event" : "Create event"}</button></div>
      </form>
      <div className="admin-card-grid">
        {visibleEvents.map((event) => (
          <article className="admin-card" key={event.id}>
            <h3>{event.title}</h3>
            <p>{event.date}</p>
            <span className={`status-badge ${getEventStatus(event) === "past" ? "rejected" : "accepted"}`}>{getEventStatus(event)}</span>
            <div className="button-set admin-card-actions">
              <button type="button" className="btn secondary" onClick={() => editEvent(event)}>Edit</button>
              {event.published === false
                ? <button type="button" className="btn secondary" onClick={() => publishEvent(event)}>Publish</button>
                : <button type="button" className="btn secondary" onClick={() => removeEvent(event)}>Delete</button>}
            </div>
          </article>
        ))}
        {!loading && visibleEvents.length === 0 && <p className="empty-note">No events found in Firestore.</p>}
      </div>
    </AdminShell>
  );
}

export default function Admin() {
  return null;
}
