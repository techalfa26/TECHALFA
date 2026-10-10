import { useMemo, useState } from "react";
import EventCard from "../components/EventCard";
import { events } from "../data";

const categories = ["All events", ...new Set(events.map((event) => event.category))];

export default function Events() {
  const [category, setCategory] = useState("All events");
  const visibleEvents = useMemo(
    () => events.filter((event) => category === "All events" || event.category === category),
    [category],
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
        {upcoming.length > 0 && <EventGroup title="Upcoming events" items={upcoming} />}
        {past.length > 0 && <EventGroup title="Past events" items={past} />}
        {visibleEvents.length === 0 && <p className="empty-state">There are no events in this category yet.</p>}
      </section>
    </main>
  );
}

function EventGroup({ title, items }) {
  return (
    <section className="event-group" aria-label={title}>
      <div className="section-heading compact-heading"><h2>{title}</h2></div>
      <div className="event-grid">
        {items.map((event) => <EventCard key={event.id} event={event} />)}
      </div>
    </section>
  );
}
