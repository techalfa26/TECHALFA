import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import EventCard from "../components/EventCard";
import ParticleMorph from "../components/ParticleMorph";
import Reveal from "../components/Reveal";
import { communityLeaders, communityPartners, events, homeAboutImage, homeActivities, brandLogo, whyJoinLogo } from "../data";
import { submitForm } from "../forms";
import usePublicCollection from "../usePublicCollection";
import { firebaseEnabled, savePublicSubmission } from "../firebase";

const emptyReview = { name: "", organization: "", review: "", rating: "", website: "" };

function getSavedReviews() {
  if (typeof window === "undefined") return [];

  let stored;
  try {
    stored = JSON.parse(window.localStorage.getItem("techalfa-pending-reviews") || "[]");
  } catch {
    return [];
  }
  if (!Array.isArray(stored)) return [];

  const reviews = stored
    .filter((item) => item && typeof item === "object" && item.status !== "sample")
    .map((item) => {
      const name = [item.name, item.studentName, item.userName]
        .find((value) => typeof value === "string" && value.trim())
        ?.trim() || "Community member";
      const initials = typeof item.initials === "string" && item.initials
        ? item.initials
        : name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
      return {
        ...item,
        name,
        college: item.college || item.organization || "",
        review: typeof item.review === "string" ? item.review : "",
        rating: item.rating ?? "",
        initials,
        status: item.status || "pending",
      };
    });

  if (reviews.length !== stored.length) {
    try {
      window.localStorage.setItem("techalfa-pending-reviews", JSON.stringify(reviews));
    } catch {
      return reviews;
    }
  }
  return reviews;
}

export default function Home() {
  const { data: publicEvents, error: eventsError } = usePublicCollection("events", events);
  const { data: contentRecords, error: contentError } = usePublicCollection("websiteContent", []);
  const { data: approvedReviews, error: reviewsError } = usePublicCollection("studentReviews", []);
  const homeContent = contentRecords.find((item) => item.id === "home") || {};
  const upcomingEvents = publicEvents.filter((event) => event.status === "upcoming");
  const pastEvents = publicEvents.filter((event) => event.status === "past");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewState, setReviewState] = useState("idle");
  const [reviewMessage, setReviewMessage] = useState("");
  const [review, setReview] = useState(emptyReview);
  const [submittedReviews, setSubmittedReviews] = useState(getSavedReviews);
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (reviewOpen && !dialog.open) dialog.showModal();
    if (!reviewOpen && dialog.open) dialog.close();
  }, [reviewOpen]);

  function updateReview(event) {
    const { name, value } = event.target;
    setReview((current) => ({ ...current, [name]: value }));
  }

  async function submitReview(event) {
    event.preventDefault();
    if (reviewState === "sending") return;
    if (![review.name, review.organization, review.review, review.rating].every((value) => value.trim())) {
      setReviewState("error");
      setReviewMessage("Please complete your name, college or organization, rating, and review before submitting.");
      return;
    }
    setReviewState("sending");
    setReviewMessage("");
    const pending = {
      name: review.name.trim(),
      college: review.organization.trim(),
      review: review.review.trim(),
      rating: review.rating,
      initials: review.name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      status: "pending",
    };

    try {
      await submitForm("Student Review Submission", {
        Name: pending.name,
        "College / organization": pending.college,
        Rating: `${pending.rating} / 5`,
        Review: pending.review,
      }, review.website);
      let savedReview = pending;
      let archiveError = "";
      if (firebaseEnabled) {
        try {
          savedReview = await savePublicSubmission("studentReviews", pending);
        } catch (error) {
          archiveError = error instanceof Error ? error.message : "The review could not be saved for moderation.";
        }
      }
      const nextReviews = [savedReview, ...submittedReviews];
      setSubmittedReviews(nextReviews);
      let persistenceMessage = "";
      try {
        window.localStorage.setItem("techalfa-pending-reviews", JSON.stringify(nextReviews));
      } catch {
        persistenceMessage = "Your review was emailed for moderation and is visible here for this session, but this browser could not save it for your next visit.";
      }
      setReviewState("pending");
      setReviewMessage(archiveError
        ? `Your review was emailed, but could not be added to the moderation queue: ${archiveError}`
        : persistenceMessage || (firebaseEnabled
          ? "Your review was sent for moderation. It will be published if approved."
          : "Your review was emailed for moderation and is shown only in this browser because Firebase is not configured."));
      setReview(emptyReview);
    } catch (error) {
      setReviewState("error");
      setReviewMessage(error instanceof TypeError
        ? "We couldn’t connect to the email service. Please try again."
        : error instanceof Error ? error.message : "We couldn’t send your review. Please try again.");
    }
  }

  return (
    <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <img className="hero-brand-logo" src={brandLogo} alt="TechAlfa India" width="1412" height="1114" fetchPriority="high" />
            <span className="eyebrow">A community for student builders</span>
            <h1>{homeContent.heroTitle || <>Learn together.<br /><span>Build what’s next.</span></>}</h1>
            <p className="lead">{homeContent.heroSubtitle || "TechAlfa brings students together in Nagpur and across India through coding, AI, hackathons, technical learning, peer collaboration, and hands-on projects."}</p>
            <div className="button-row">
              <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
              <Link className="btn secondary" to="/events"><Icon name="calendar" /> Explore Events</Link>
              <Link className="btn secondary" to="/about">About TechAlfa <Icon name="arrow" /></Link>
            </div>
          </div>
          <div className="hero-visual">
            {homeContent.heroImage
              ? <img className="hero-content-image" src={homeContent.heroImage} alt="TechAlfa community" />
              : <ParticleMorph />}
          </div>
        </div>
      </section>

      <section className="section wrap home-about" id="about-techalfa">
        <Reveal className="home-about-copy">
          <span className="eyebrow">About TechAlfa</span>
          {contentError && <p className="form-message error" role="status">Updated homepage content could not be loaded. Showing the existing page content.</p>}
          <h2>{homeContent.homeAboutTitle || "Connect curious minds. Turn shared ideas into real-world skills."}</h2>
          <p>{homeContent.homeAboutText || "TechAlfa is a technology-driven community connecting students, colleges, and industry through learning, collaboration, innovation, and practical opportunities. We create space for students to learn by building, collaborate on meaningful projects, participate in technical events, and develop skills for real-world challenges."}</p>
          {!homeContent.homeAboutText && <p>Our mission is to build an inclusive ecosystem where knowledge is shared, ideas become projects, and collaboration creates opportunities for everyone.</p>}
          <Link className="btn primary about-button" to="/about">About TechAlfa <Icon name="arrow" /></Link>
        </Reveal>
        <Reveal className="about-image-card" delay={100}>
          <img src={homeContent.homeAboutImage || homeAboutImage} alt="TechAlfa community and technology" loading="lazy" />
          <span className="about-image-note"><Icon name="users" /> Learning and building together</span>
        </Reveal>
      </section>

      <section className="section section-tint home-events">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Community calendar</span><h2>Upcoming Events</h2></div>
            <Link className="text-link" to="/events">View all events <Icon name="arrow" /></Link>
          </div>
          {eventsError && <p className="form-message error" role="status">Live events could not be loaded. Showing the current published event information.</p>}
          {upcomingEvents.length > 0 ? (
            <div className="event-grid">{upcomingEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>
          ) : (
            <p className="home-empty-message">No upcoming event is scheduled yet. Check back soon for the next TechAlfa experience.</p>
          )}
        </div>
      </section>

      <section className="section wrap">
        <div className="section-heading">
          <div><span className="eyebrow">Community archive</span><h2>Past Events</h2></div>
          <Link className="text-link" to="/events">Browse event archive <Icon name="arrow" /></Link>
        </div>
        {pastEvents.length > 0 ? (
          <div className="event-grid">{pastEvents.map((event) => <EventCard key={event.id} event={event} />)}</div>
        ) : (
          <div className="empty-state"><h3>Event archive coming soon</h3><p>Past TechAlfa events will appear here when event details are available.</p></div>
        )}
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Our community in action</span><h2>What We Do</h2></div>
            <p className="section-intro">Create, practice, and grow through meaningful community activities.</p>
          </div>
          <div className="activity-grid home-activity-grid">
            {homeActivities.map(([icon, title, description], index) => (
              <Reveal as="article" className="activity-card" delay={index * 65} key={title}>
                <span className="feature-icon"><Icon name={icon} /></span>
                <h3>{title}</h3>
                <p>{description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap" id="student-experiences">
        <div className="section-heading review-heading">
          <div><span className="eyebrow">Student Experiences</span><h2>Stories from the community</h2><p className="section-intro">Experiences are reviewed before they are published here.</p></div>
          <button className="btn primary" type="button" onClick={() => { setReviewState("idle"); setReviewMessage(""); setReviewOpen(true); }}>Add Your Review <Icon name="arrow" /></button>
        </div>
        <div className="testimonial-grid">
          {reviewsError && <p className="form-message error" role="status">Published experiences could not be loaded. Please try again later.</p>}
          {[...approvedReviews, ...submittedReviews.filter((item) => !approvedReviews.some((published) => published.id && published.id === item.id))].length ? [...approvedReviews, ...submittedReviews.filter((item) => !approvedReviews.some((published) => published.id && published.id === item.id))].map((item, index) => (
            <Reveal as="article" className="testimonial-card review-card" delay={index * 65} key={`${item.name}-${index}`}>
              <span className="review-status">{item.status === "pending" ? "Pending approval" : item.status}</span>
              <div className="review-author">
                <span className="sample-avatar" aria-hidden="true">{item.initials}</span>
                <span><strong>{item.name}</strong>{item.college && <span>{item.college}</span>}</span>
              </div>
              {item.rating && <p className="review-rating">Rating: {item.rating} / 5</p>}
              <span className="quote-mark" aria-hidden="true">“</span>
              <p>{item.review}</p>
            </Reveal>
          )) : <p className="home-empty-message">No reviews have been shared yet. Add your review to get started.</p>}
        </div>
      </section>

      <section className="wrap section join-promo-section">
        <Reveal as="div" className="join-promo">
          <div className="join-promo-copy">
            <span className="eyebrow">Why Join TechAlfa India?</span>
            <h2>Build. Learn. Connect. Grow.</h2>
            <p>Join a community where technology meets collaboration. Explore new ideas, work on meaningful projects, connect with like-minded students and professionals, participate in technical events, and take the next step in your technology journey.</p>
            <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
          </div>
          <div className="join-promo-image">
            <img src={whyJoinLogo} alt="TechAlfa logo" loading="lazy" />
          </div>
        </Reveal>
      </section>

      <section className="section section-tint" id="community-leadership">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Community Leadership</span><h2>Our Leaders</h2></div>
          </div>
          <div className="leader-grid">
            {communityLeaders.map((leader, index) => (
              <Reveal as="article" className="leader-card" delay={index * 80} key={leader.position}>
                <img className="leader-avatar" src={leader.image} alt={leader.name} loading="lazy" />
                <div><span className="tag">{leader.position}</span><h3>{leader.name}</h3></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap partner-section" id="partners">
        <div className="section-heading">
          <div><span className="eyebrow">Our Partners &amp; Collaborators</span><h2>Growing through collaboration</h2></div>
        </div>
        <div className="partner-grid">
          {communityPartners.map((partner, index) => (
            <Reveal as="article" className="partner-card" delay={index * 45} key={partner.name}>
              <img src={partner.image} alt={`${partner.name} logo`} loading="lazy" />
              <strong>{partner.name}</strong>
            </Reveal>
          ))}
        </div>
        <Link className="btn secondary partner-cta" to="/contact">Become a Partner <Icon name="arrow" /></Link>
      </section>

      {reviewOpen && (
        <dialog
          ref={dialogRef}
          className="review-dialog"
          aria-labelledby="review-dialog-title"
          onClose={() => setReviewOpen(false)}
          onClick={(event) => { if (event.target === dialogRef.current) setReviewOpen(false); }}
        >
          <div className="review-dialog-heading">
            <div><span className="eyebrow">Student Experiences</span><h2 id="review-dialog-title">Share your experience</h2></div>
            <button type="button" className="review-close" aria-label="Close review form" onClick={() => setReviewOpen(false)}><Icon name="close" /></button>
          </div>
          <p className="review-disclosure">Reviews are emailed for moderation and remain pending until approved.</p>
          {reviewState === "pending" ? (
            <div className="review-pending" role="status">
              <strong>Pending moderation</strong>
              <p>{reviewMessage}</p>
              <button className="btn primary" type="button" onClick={() => setReviewOpen(false)}>Done</button>
            </div>
          ) : (
            <form className="review-form" onSubmit={submitReview}>
              <label className="field">Student name <span aria-hidden="true">*</span><input name="name" value={review.name} onChange={updateReview} required maxLength={100} autoComplete="name" /></label>
              <label className="field">College or organization <span aria-hidden="true">*</span><input name="organization" value={review.organization} onChange={updateReview} required maxLength={150} autoComplete="organization" /></label>
              <label className="field">Your review <span aria-hidden="true">*</span><textarea name="review" value={review.review} onChange={updateReview} required minLength={10} maxLength={1000} rows={4} /></label>
              <label className="field">Rating <span aria-hidden="true">*</span><select name="rating" value={review.rating} onChange={updateReview} required><option value="">Choose a rating</option><option value="5">5 — Excellent</option><option value="4">4 — Great</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Needs improvement</option></select></label>
              <label className="honeypot" aria-hidden="true" tabIndex="-1">Leave this field empty<input name="website" value={review.website} onChange={updateReview} autoComplete="off" tabIndex="-1" /></label>
              {reviewMessage && reviewState === "error" && <p className="form-message error" role="alert">{reviewMessage}</p>}
              <button className="btn primary submit-button" type="submit" disabled={reviewState === "sending"}>
                {reviewState === "sending" ? <><span className="spinner" aria-hidden="true" /> Sending review…</> : <>Submit for review <Icon name="arrow" /></>}
              </button>
              <p className="form-privacy">Your review is emailed for moderation and stored as pending in this browser.</p>
            </form>
          )}
        </dialog>
      )}
    </main>
  );
}
