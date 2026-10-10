import { Link } from "react-router-dom";
import Icon from "./Icon";

export default function EventCard({ event }) {
  return (
    <article className="event-card">
      <Link className="event-card-link" to={`/events/${event.id}`} aria-label={`View details for ${event.title}`}>
        {event.image
          ? <div className="event-image"><img src={event.image} alt="" loading="lazy" /></div>
          : <div className="event-image event-image-placeholder" aria-hidden="true"><Icon name="calendar" /></div>}
        <div className="event-card-content">
          <div className="event-labels">
            <span className="tag">{event.category}</span>
            <span className={`status status-${event.status}`}>{event.status === "upcoming" ? "Upcoming" : "Past event"}</span>
          </div>
          <h3>{event.title}</h3>
          <p>{event.description}</p>
          <div className="event-meta">
            <span><Icon name="calendar" />{event.date}</span>
            <span><Icon name="pin" />{event.details?.venue ?? event.mode}</span>
          </div>
        </div>
        <div className="event-card-footer">
          <span>{event.badge}{event.registration ? ` · ${event.registration}` : ""}</span>
          <span className="text-link">View details <Icon name="arrow" /></span>
        </div>
      </Link>
    </article>
  );
}
