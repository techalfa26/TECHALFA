import { useEffect, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import { events } from "../data";
import usePublicCollection from "../usePublicCollection";

export default function EventDetails() {
  const { eventId } = useParams();
  const { data: publicEvents, error } = usePublicCollection("events", events);
  const event = publicEvents.find((item) => item.id === eventId);

  if (!event) {
    return (
      <main className="wrap page-main">
        <section className="empty-state">
          <span className="eyebrow">Event not found</span>
          <h1>This event isn’t available.</h1>
          <p>{error ? "Live event details could not be loaded. Please try again later." : "It may have moved, or its details may not be published."}</p>
          <Link className="btn primary" to="/events">Browse all events</Link>
        </section>
      </main>
    );
  }

  if (event.id === "techalfa-2-0") {
    return <TechAlfaComingSoon event={event} />;
  }

  const media = event.details?.photos ?? [];
  const description = event.details?.description ?? event.description;
  const venue = event.details?.venue ?? event.mode;

  return (
    <main>
      <section className="event-detail-hero">
        {event.image && <img className="event-detail-cover" src={event.image} alt="" />}
        <div className="event-detail-overlay" />
        <div className="wrap event-detail-heading">
          <Link className="back-link" to="/events"><Icon name="arrow" /> All events</Link>
          <div className="event-labels">{event.category && <span className="tag">{event.category}</span>}<span className={`status status-${event.status}`}>{event.status === "upcoming" ? "Upcoming" : "Past event"}</span></div>
          <h1>{event.title}</h1>
          {(event.date || event.details?.time || venue) && (
            <div className="event-detail-meta">
              {event.date && <span><Icon name="calendar" />{event.date}</span>}
              {event.details?.time && <span><Icon name="clock" />{event.details.time}</span>}
              {venue && <span><Icon name="pin" />{venue}</span>}
            </div>
          )}
        </div>
      </section>
      <div className="wrap event-detail-layout section">
        <article className="event-description">
          <span className="eyebrow">About this event</span>
          <h2>{event.title}</h2>
          {description && <p>{description}</p>}
          {event.details?.qrCodeOnPoster && event.image && (
            <section className="detail-section event-poster-section">
              <h2>Event Poster</h2>
              <img className="event-poster-full" src={event.image} alt={`${event.title} poster, including a QR code for registration`} loading="lazy" />
            </section>
          )}
          {event.details?.challenges?.length > 0 && (
            <section className="detail-section">
              <h2>Challenges</h2>
              <div className="event-challenge-grid">
                {event.details.challenges.map((challenge) => (
                  <article className="event-challenge-card" key={challenge.name}>
                    <h3>{challenge.name}</h3>
                    <p>{challenge.description}</p>
                    <dl><div><dt>Entry fee</dt><dd>{challenge.fee}</dd></div><div><dt>Team size</dt><dd>{challenge.teamSize}</dd></div></dl>
                  </article>
                ))}
              </div>
            </section>
          )}
          {event.details?.prizePool && <section className="detail-section"><h2>Prize Pool</h2><p className="event-prize-pool">{event.details.prizePool}</p></section>}
          {event.details?.opportunities?.length > 0 && (
            <section className="detail-section">
              <h2>Exciting Prizes &amp; Opportunities</h2>
              <ul className="detail-list">{event.details.opportunities.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          )}
          {event.details?.highlights?.length > 0 && (
            <section className="detail-section">
              <h2>Available highlights</h2>
              <ul className="detail-list">{event.details.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          )}
          {event.details?.contacts?.length > 0 && (
            <section className="detail-section">
              <h2>Contact Persons</h2>
              <ul className="event-contact-list">{event.details.contacts.map(([name, phone]) => <li key={name}><strong>{name}</strong><a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a></li>)}</ul>
            </section>
          )}
          {event.details?.sponsors?.length > 0 && <section className="detail-section"><h2>Sponsored By</h2><p>{event.details.sponsors.join(" & ")}</p><p>Presented By: {event.details.presenter}</p></section>}
          {event.details?.closingMessage && <p className="event-closing-message">{event.details.closingMessage}</p>}
          {media.length > 0 && (
            <section className="detail-section">
              <h2>Event gallery</h2>
              <div className="detail-gallery">
                {media.map((item) => <MediaItem key={item.src ?? item.url} item={item} />)}
              </div>
            </section>
          )}
          {event.details?.video && (
            <section className="detail-section">
              <h2>Event recording</h2>
              <video className="event-video" controls preload="metadata" poster={event.details.videoPoster}>
                <source src={event.details.video} />
                Your browser does not support video playback.
              </video>
            </section>
          )}
        </article>
        <aside className="event-facts">
          <span className="eyebrow">Event information</span>
          <dl>
            {event.date && <div><dt>Date</dt><dd>{event.date}</dd></div>}
            {event.details?.time && <div><dt>Time</dt><dd>{event.details.time}</dd></div>}
            {venue && <div><dt>Venue / format</dt><dd>{venue}</dd></div>}
            <div><dt>Event status</dt><dd>{event.status === "upcoming" ? "Upcoming" : "Past event"}</dd></div>
            {event.registration && <div><dt>Event notes</dt><dd>{event.registration}</dd></div>}
          </dl>
          {event.status !== "past" && (
            <>
              {event.details?.registrationUrl && <p>{event.details?.qrCodeOnPoster ? "Scan the QR code on the event poster to register, or use the button below." : "Use the registration link below to register."}</p>}
              {event.details?.registrationUrl && <a className="btn primary event-register-button" href={event.details.registrationUrl} target="_blank" rel="noopener noreferrer">Register Now <Icon name="arrow" /></a>}
            </>
          )}
          {event.details?.instagramUrl && <a className="btn secondary event-instagram-button" href={event.details.instagramUrl} target="_blank" rel="noopener noreferrer">Follow on Instagram <Icon name="arrow" /></a>}
          <Link className="btn secondary" to="/events">Back to events</Link>
        </aside>
      </div>
    </main>
  );
}

function TechAlfaComingSoon({ event }) {
  const dialogRef = useRef(null);
  const ignoreNextCloseRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) {
        ignoreNextCloseRef.current = true;
        dialog.close();
      }
    };
  }, []);

  return (
    <main className="event-coming-soon-page">
      <dialog
        ref={dialogRef}
        className="event-coming-soon-dialog"
        aria-labelledby="techalfa-coming-soon-title"
        aria-describedby="techalfa-coming-soon-copy"
        onClose={() => {
          if (ignoreNextCloseRef.current) {
            ignoreNextCloseRef.current = false;
            return;
          }
          navigate("/events", { replace: true });
        }}
        onClick={(clickEvent) => {
          if (clickEvent.target === dialogRef.current) dialogRef.current.close();
        }}
      >
        <button className="event-coming-soon-close" type="button" aria-label="Close event announcement" autoFocus onClick={() => dialogRef.current?.close()}>
          <Icon name="close" />
        </button>
        <span className="eyebrow">Technology &amp; Innovation</span>
        <p className="event-coming-soon-kicker">{event.title}</p>
        <h1 id="techalfa-coming-soon-title">COMING SOON</h1>
        <p id="techalfa-coming-soon-copy">{event.description}</p>
        <dl className="event-coming-soon-details">
          {event.organizer && <div><dt>Organizer</dt><dd>{event.organizer}</dd></div>}
          {event.theme && <div><dt>Theme</dt><dd>{event.theme}</dd></div>}
        </dl>
        <Link className="btn primary" to="/events">Explore other events</Link>
      </dialog>
    </main>
  );
}

function MediaItem({ item }) {
  if (item.video) {
    return (
      <video className="event-video" controls preload="metadata" poster={item.poster}>
        <source src={item.video} />
        Your browser does not support video playback.
      </video>
    );
  }

  return <img src={item.src} alt={item.alt} loading="lazy" />;
}
