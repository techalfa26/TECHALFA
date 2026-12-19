import { Link } from "react-router-dom";
import Icon from "./Icon";

export default function EventCard({ event }) {
  const posterEvent = ["rising-india-hackathon", "cyber-hunt"].includes(event.id);
  const techAlfaTwo = event.id === "techalfa-2-0";
  const CardLink = techAlfaTwo ? "a" : Link;
  const cardLinkProps = techAlfaTwo
    ? { href: "https://techalfa20.vercel.app/", target: "_blank", rel: "noopener noreferrer" }
    : { to: `/events/${event.id}` };
  return (
    <article className="event-card">
      <CardLink className="event-card-link" {...cardLinkProps} aria-label={techAlfaTwo ? `Open ${event.title} website in a new tab` : `View details for ${event.title}`}>
        {event.image
          ? <div className={`event-image${event.id === "techalfa-2-0" || posterEvent ? " event-image-poster" : ""}`}><img src={event.image} alt={event.imagePlaceholder ? "Illustrative artwork; official event photography is not available yet" : `${event.title} event poster`} loading="lazy" />{event.imagePlaceholder && <span className="event-placeholder-label">Illustrative placeholder</span>}</div>
          : <div className="event-image event-image-placeholder" aria-hidden="true"><Icon name="calendar" /></div>}
        <div className="event-card-content">
          <div className="event-labels">
            {event.category && <span className="tag">{event.category}</span>}
            <span className={`status status-${event.status}`}>{event.status === "upcoming" ? "Upcoming" : "Past event"}</span>
          </div>
          <h3>{event.title}</h3>
          {event.description && <p>{event.description}</p>}
          {(event.date || event.details?.venue || event.mode) && (
            <div className="event-meta">
              {event.date && <span><Icon name="calendar" />{event.date}</span>}
              {(event.details?.venue || event.mode) && <span><Icon name="pin" />{event.details?.venue ?? event.mode}</span>}
            </div>
          )}
        </div>
      </CardLink>
      <div className="event-card-footer">
        {event.badge && <span>{event.badge}</span>}
        <div className="event-card-actions">
          {techAlfaTwo
            ? <a className="text-link" href="https://techalfa20.vercel.app/" target="_blank" rel="noopener noreferrer">Visit Website <Icon name="arrow" /></a>
            : <Link className="text-link" to={`/events/${event.id}`}>View Details <Icon name="arrow" /></Link>}
          {event.status !== "past" && event.details?.registrationUrl && <a className="btn primary event-card-register" href={event.details.registrationUrl} target="_blank" rel="noopener noreferrer">Register Now <Icon name="arrow" /></a>}
        </div>
      </div>
    </article>
  );
}
