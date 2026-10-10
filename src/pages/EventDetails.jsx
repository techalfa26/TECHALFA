import { Link, useParams } from "react-router-dom";
import Icon from "../components/Icon";
import { events } from "../data";

export default function EventDetails() {
  const { eventId } = useParams();
  const event = events.find((item) => item.id === eventId);

  if (!event) {
    return (
      <main className="wrap page-main">
        <section className="empty-state">
          <span className="eyebrow">Event not found</span>
          <h1>This event isn’t available.</h1>
          <p>It may have moved, or its details may not be published.</p>
          <Link className="btn primary" to="/events">Browse all events</Link>
        </section>
      </main>
    );
  }

  const media = event.details?.photos ?? [];
  const description = event.details?.description ?? event.description;

  return (
    <main>
      <section className="event-detail-hero">
        {event.image && <img className="event-detail-cover" src={event.image} alt="" />}
        <div className="event-detail-overlay" />
        <div className="wrap event-detail-heading">
          <Link className="back-link" to="/events"><Icon name="arrow" /> All events</Link>
          <div className="event-labels"><span className="tag">{event.category}</span><span className={`status status-${event.status}`}>{event.status === "upcoming" ? "Upcoming" : "Past event"}</span></div>
          <h1>{event.title}</h1>
          <div className="event-detail-meta"><span><Icon name="calendar" />{event.date}</span><span><Icon name="clock" />Time not provided</span><span><Icon name="pin" />{event.details?.venue ?? event.mode}</span></div>
        </div>
      </section>
      <div className="wrap event-detail-layout section">
        <article className="event-description">
          <span className="eyebrow">About this event</span>
          <h2>What it was about</h2>
          <p>{description}</p>
          {event.details?.highlights?.length > 0 && (
            <section className="detail-section">
              <h2>Available highlights</h2>
              <ul className="detail-list">{event.details.highlights.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          )}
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
            <div><dt>Date</dt><dd>{event.date}</dd></div>
            <div><dt>Time</dt><dd>{event.details?.time ?? "Not provided"}</dd></div>
            <div><dt>Venue / format</dt><dd>{event.details?.venue ?? event.mode}</dd></div>
            <div><dt>Event status</dt><dd>{event.status === "upcoming" ? "Upcoming" : "Past event"}</dd></div>
            {event.registration && <div><dt>Event notes</dt><dd>{event.registration}</dd></div>}
          </dl>
          <p>Additional speaker, organizer, team, and result details have not been published here.</p>
          <Link className="btn secondary" to="/events">Back to events</Link>
        </aside>
      </div>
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
