import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import EventCard from "../components/EventCard";
import Reveal from "../components/Reveal";
import { events } from "../data";
import usePublicCollection from "../usePublicCollection";

export default function Events() {
  const { data: publicEvents, error } = usePublicCollection("events", events);
  const [category, setCategory] = useState("All events");
  const categories = ["All events", ...new Set(publicEvents.map((event) => event.category).filter(Boolean))];
  const visibleEvents = useMemo(
    () => publicEvents.filter((event) => category === "All events" || event.category === category),
    [category, publicEvents],
  );
  const upcoming = visibleEvents.filter((event) => event.status === "upcoming");
  const past = visibleEvents.filter((event) => event.status === "past");

  return (
    <main>
      <section className="page-hero">
        <div className="wrap page-hero-row">
          <div><span className="eyebrow">Community calendar</span><h1>Make something happen.</h1></div>
          <p className="lead">Hackathons, workshops, and meetups to learn new skills and build alongside the community.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="filter-bar" aria-label="Filter events by category">
          {categories.map((item) => (
            <button key={item} type="button" className={`filter-chip${category === item ? " selected" : ""}`} aria-pressed={category === item} onClick={() => setCategory(item)}>
              {item}
            </button>
          ))}
        </div>
        {error && <p className="form-message error" role="status">Live events could not be loaded. Showing the current published event information.</p>}
        <EventGroup title="Upcoming Events" items={upcoming} emptyMessage="No upcoming events are scheduled right now. Check back soon for new ways to learn and build together." />
        <EventGroup title="Past Events" items={past} emptyMessage="There are no past events in this category yet." />
      </section>
      <section className="section section-tint">
        <Reveal className="wrap events-gallery-cta">
          <div>
            <span className="eyebrow">Community memories</span>
            <h2>See the moments behind the milestones.</h2>
            <p>Explore event photos and shared moments from TechAlfa workshops, hackathons, and community activities.</p>
          </div>
          <Link className="btn primary" to="/gallery">Explore Event Gallery <Icon name="arrow" /></Link>
        </Reveal>
      </section>
    </main>
  );
}

function EventGroup({ title, items, emptyMessage }) {
  return (
    <section className="event-group" aria-label={title}>
      <div className="section-heading compact-heading"><h2>{title}</h2></div>
      {items.length > 0
        ? <div className="event-grid">{items.map((event) => <EventCard key={event.id} event={event} />)}</div>
        : <p className="home-empty-message">{emptyMessage}</p>}
    </section>
  );
}
