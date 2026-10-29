import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import EventCard from "../components/EventCard";
import Hologram from "../components/Hologram";
import Reveal from "../components/Reveal";
import { communityLeaders, communityPartners, events, homeActivities, sampleReviews } from "../data";

const upcomingEvents = events.filter((event) => event.status === "upcoming");
const pastEvents = events.filter((event) => event.status === "past");

const emptyReview = { name: "", organization: "", review: "", rating: "", image: null };

export default function Home() {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewState, setReviewState] = useState("idle");
  const [reviewMessage, setReviewMessage] = useState("");
  const [review, setReview] = useState(emptyReview);
  const [imageError, setImageError] = useState("");
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (reviewOpen && !dialog.open) dialog.showModal();
    if (!reviewOpen && dialog.open) dialog.close();
  }, [reviewOpen]);

  function updateReview(event) {
    const { name, value, files } = event.target;
    if (name === "image") {
      const file = files?.[0] ?? null;
      if (file && (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024)) {
        setImageError("Choose an image file smaller than 2 MB.");
        event.target.value = "";
        return;
      }
      setImageError("");
      setReview((current) => ({ ...current, image: file }));
      return;
    }
    setReview((current) => ({ ...current, [name]: value }));
  }

  function submitReview(event) {
    event.preventDefault();
    setReviewState("pending");
    setReviewMessage("Marked pending in this page session only. No moderation queue or persistence service is connected, so your review has not been saved or published.");
    setReview(emptyReview);
  }

  return (
    <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <img className="hero-brand-logo" src="/favicon.svg" alt="TechAlfa" />
            <span className="eyebrow">A community for student builders</span>
            <h1>Learn together.<br /><span>Build what’s next.</span></h1>
            <p className="lead">TechAlfa brings students together through technical learning, hackathons, peer collaboration, and hands-on projects.</p>
            <div className="button-row">
              <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
              <Link className="btn secondary" to="/events"><Icon name="calendar" /> Explore Events</Link>
              <Link className="btn secondary" to="/about">About TechAlfa <Icon name="arrow" /></Link>
            </div>
          </div>
          <div className="hero-visual">
            <Hologram />
          </div>
        </div>
      </section>

      <section className="section wrap home-about" id="about-techalfa">
        <Reveal className="home-about-copy">
          <span className="eyebrow">About TechAlfa</span>
          <h2>Connect curious minds. Turn shared ideas into real-world skills.</h2>
          <p>TechAlfa is a technology-driven community connecting students, colleges, and industry through learning, collaboration, innovation, and practical opportunities. We create space for students to learn by building, collaborate on meaningful projects, participate in technical events, and develop skills for real-world challenges.</p>
          <p>Our mission is to build an inclusive ecosystem where knowledge is shared, ideas become projects, and collaboration creates opportunities for everyone.</p>
          <Link className="btn primary about-button" to="/about">About TechAlfa <Icon name="arrow" /></Link>
        </Reveal>
        <Reveal className="about-image-card" delay={100}>
          <img src="/images/event1.jpg" alt="A technology event from the current TechAlfa event archive" loading="lazy" />
          <span className="about-image-note"><Icon name="users" /> Learning and building together</span>
        </Reveal>
      </section>

      <section className="section section-tint home-events">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Community calendar</span><h2>Upcoming Events</h2></div>
            <Link className="text-link" to="/events">View all events <Icon name="arrow" /></Link>
          </div>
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
          <div><span className="eyebrow">Student Experiences</span><h2>Stories from the community</h2><p className="section-intro">The cards below are sample placeholders, not verified or published student testimonials.</p></div>
          <button className="btn primary" type="button" onClick={() => { setReviewState("idle"); setReviewMessage(""); setReviewOpen(true); }}>Add Your Review <Icon name="arrow" /></button>
        </div>
        <div className="testimonial-grid">
          {sampleReviews.map((item, index) => (
            <Reveal as="article" className="testimonial-card sample-review" delay={index * 65} key={item.name}>
              <span className="sample-label">Placeholder testimonial</span>
              <span className="quote-mark" aria-hidden="true">“</span>
              <p>{item.review}</p>
              <div className="testimonial-person sample-person">
                <span className="sample-avatar" aria-hidden="true">{item.initials}</span>
                <span><strong>{item.name}</strong><span>{item.college}</span></span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap section join-promo-section">
        <Reveal as="div" className="join-promo">
          <div className="join-promo-copy">
            <span className="eyebrow">Why Join TechAlfa Community?</span>
            <h2>Build. Learn. Connect. Grow.</h2>
            <p>Join a community where technology meets collaboration. Explore new ideas, work on meaningful projects, connect with like-minded students and professionals, participate in technical events, and take the next step in your technology journey.</p>
            <Link className="btn primary" to="/join">Join Community <Icon name="arrow" /></Link>
          </div>
          <div className="join-promo-image">
            <img src="/images/event3.jpg" alt="Technology learning environment from the current TechAlfa event archive" loading="lazy" />
          </div>
        </Reveal>
      </section>

      <section className="section section-tint" id="community-leadership">
        <div className="wrap">
          <div className="section-heading">
            <div><span className="eyebrow">Community Leadership</span><h2>Our Leaders</h2></div>
            <p className="section-intro">Names and biographies are placeholders until verified profiles are provided.</p>
          </div>
          <div className="leader-grid">
            {communityLeaders.map((leader, index) => (
              <Reveal as="article" className="leader-card" delay={index * 80} key={leader.position}>
                <span className={`leader-avatar leader-avatar-${index + 1}`} aria-hidden="true">{leader.initials}</span>
                <div><span className="tag">{leader.position}</span><h3>{leader.name}</h3><p>{leader.bio}</p></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap partner-section" id="partners">
        <div className="section-heading">
          <div><span className="eyebrow">Our Partners &amp; Collaborators</span><h2>Growing through collaboration</h2></div>
          <p className="section-intro">These five cards are clearly marked placeholders, not actual TechAlfa partners.</p>
        </div>
        <div className="partner-grid">
          {communityPartners.map((partner, index) => (
            <Reveal as="article" className="partner-card" delay={index * 45} key={partner.mark}>
              <span className={`partner-mark partner-mark-${index + 1}`} aria-hidden="true">{partner.mark}</span>
              <strong>{partner.name}</strong>
              <span>{partner.category}</span>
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
          <p className="review-disclosure">This demo form has no connected backend. Submissions are not saved or published.</p>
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
              <label className="field">Rating <span className="optional">(optional)</span><select name="rating" value={review.rating} onChange={updateReview}><option value="">No rating</option><option value="5">5 — Excellent</option><option value="4">4 — Great</option><option value="3">3 — Good</option><option value="2">2 — Fair</option><option value="1">1 — Needs improvement</option></select></label>
              <label className="field">Profile image <span className="optional">(optional, max 2 MB)</span><input type="file" name="image" accept="image/*" onChange={updateReview} /></label>
              {imageError && <p className="form-message error" role="alert">{imageError}</p>}
              <button className="btn primary submit-button" type="submit">Submit for review <Icon name="arrow" /></button>
              <p className="form-privacy">Your details and image stay in this page session and are not uploaded or stored.</p>
            </form>
          )}
        </dialog>
      )}
    </main>
  );
}
