import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { events } from "../data";

const galleryItems = events.flatMap((event) =>
  (event.details?.photos ?? []).map((photo) => ({
    ...photo,
    eventId: event.id,
    eventTitle: event.title,
    category: event.category,
  })),
);
const galleryCategories = ["All", ...new Set(galleryItems.map((item) => item.category))];

export default function Gallery() {
  const [category, setCategory] = useState("All");
  const [activeIndex, setActiveIndex] = useState(null);
  const filtered = useMemo(
    () => galleryItems.filter((item) => category === "All" || item.category === category),
    [category],
  );
  const activeItem = activeIndex === null ? null : filtered[activeIndex];

  useEffect(() => {
    if (!activeItem) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((index) => (index + 1) % filtered.length);
      if (event.key === "ArrowLeft") setActiveIndex((index) => (index - 1 + filtered.length) % filtered.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem, filtered.length]);

  return (
    <main>
      <section className="page-hero">
        <div className="wrap page-hero-row">
          <div><span className="eyebrow">Community moments</span><h1>Ideas, energy, and people.</h1></div>
          <p className="lead">A look back at workshops and events documented in the TechAlfa project gallery.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="filter-bar" aria-label="Filter gallery by event category">
          {galleryCategories.map((item) => <button className={`filter-chip${category === item ? " selected" : ""}`} type="button" aria-pressed={category === item} onClick={() => { setCategory(item); setActiveIndex(null); }} key={item}>{item}</button>)}
        </div>
        {filtered.length > 0 ? (
          <div className="gallery-grid">
            {filtered.map((item, index) => (
              <button className="gallery-item" type="button" key={item.src} onClick={() => setActiveIndex(index)} aria-label={`Preview photo: ${item.alt}`}>
                {item.video
                  ? <video src={item.video} poster={item.poster} preload="metadata" aria-label={item.alt} />
                  : <img src={item.src} alt={item.alt} loading="lazy" />}
                <span className="gallery-caption"><span>{item.eventTitle}</span><Icon name={item.video ? "play" : "expand"} /></span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-state"><h2>No event photos have been published yet.</h2><p>When community event photographs or recordings are added, they’ll appear here.</p></div>
        )}
      </section>
      {activeItem && (
        <div className="lightbox-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveIndex(null); }}>
          <section className="lightbox" role="dialog" aria-modal="true" aria-label={activeItem.eventTitle}>
            <button className="lightbox-close" type="button" aria-label="Close preview" autoFocus onClick={() => setActiveIndex(null)}>×</button>
            {activeItem.video
              ? <video src={activeItem.video} poster={activeItem.poster} controls autoPlay />
              : <img src={activeItem.src} alt={activeItem.alt} />}
            <div className="lightbox-caption">
              <span><strong>{activeItem.eventTitle}</strong><small>{activeItem.alt}</small></span>
              <Link to={`/events/${activeItem.eventId}`} onClick={() => setActiveIndex(null)}>Event details <Icon name="arrow" /></Link>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
