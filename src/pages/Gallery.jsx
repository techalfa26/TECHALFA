import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { events } from "../data";
import usePublicCollection from "../usePublicCollection";

const galleryEvents = events.map((event) => ({
  ...event,
  photos: event.details?.photos ?? (event.image
    ? [{ src: event.image, alt: `${event.title} event photo` }]
    : []),
}));
const galleryEventOrder = ["technova-26", "cyber-hunt", "rising-india-hackathon", "techalfa-1-0"];
const orderedBuiltInGalleryEvents = [
  ...galleryEventOrder
    .map((eventId) => galleryEvents.find((event) => event.id === eventId))
    .filter((event) => event && event.photos.length > 0),
  ...galleryEvents.filter((event) => !galleryEventOrder.includes(event.id) && event.photos.length > 0),
];
const builtInGalleryItems = orderedBuiltInGalleryEvents.flatMap((event) =>
  event.photos.map((photo) => ({
    ...photo,
    eventId: event.id,
    eventTitle: event.title,
    eventDate: event.date,
    category: event.category,
  })),
);

export default function Gallery() {
  const { data: uploadedImages, error } = usePublicCollection("galleryImages", []);
  const orderedGalleryEvents = orderedBuiltInGalleryEvents;
  const galleryItems = useMemo(() => [
    ...builtInGalleryItems,
    ...uploadedImages.map((item) => ({
      src: item.url,
      alt: item.alt || "TechAlfa community photo",
      eventId: null,
      eventTitle: "TechAlfa Community Gallery",
      eventDate: "Community moments",
    })),
  ], [uploadedImages]);
  const [activeIndex, setActiveIndex] = useState(null);
  const openerRef = useRef(null);
  const activeItem = activeIndex === null ? null : galleryItems[activeIndex];

  useEffect(() => {
    if (!activeItem) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") setActiveIndex((index) => (index + 1) % galleryItems.length);
      if (event.key === "ArrowLeft") setActiveIndex((index) => (index - 1 + galleryItems.length) % galleryItems.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem, galleryItems.length]);

  useEffect(() => {
    if (!activeItem && openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [activeItem]);

  const previous = () => setActiveIndex((index) => (index - 1 + galleryItems.length) % galleryItems.length);
  const next = () => setActiveIndex((index) => (index + 1) % galleryItems.length);

  return (
    <main>
      <section className="page-hero gallery-page-hero">
        <div className="wrap page-hero-row">
          <div><span className="eyebrow">Community moments</span><h1>Built together, remembered together.</h1></div>
          <p className="lead">A visual archive of the people, ideas, and shared moments that make every TechAlfa experience meaningful.</p>
        </div>
      </section>
      <section className="wrap section gallery-event-list">
        {error && <p className="form-message error" role="status">New gallery photos could not be loaded. Existing gallery photos are still available.</p>}
        {orderedGalleryEvents.map((event) => (
          <section className="gallery-event-section" aria-labelledby={`gallery-${event.id}`} key={event.id}>
            <div className="gallery-event-heading">
              <div>
                <span className="eyebrow">{event.category} · {event.date}</span>
                <h2 id={`gallery-${event.id}`}>{event.title}</h2>
              </div>
              <Link className="text-link" to={`/events/${event.id}`}>Event details <Icon name="arrow" /></Link>
            </div>
            {event.photos.length > 0 ? (
              <div className="gallery-grid">
                {event.photos.map((item) => {
                  const index = galleryItems.findIndex((galleryItem) => galleryItem.src === item.src && galleryItem.eventId === event.id);
                  return (
                    <button
                      className="gallery-item"
                      type="button"
                      key={item.src}
                      onClick={(clickEvent) => { openerRef.current = clickEvent.currentTarget; setActiveIndex(index); }}
                      aria-label={`View image: ${item.alt}`}
                    >
                      {item.video
                        ? <video src={item.video} poster={item.poster} preload="none" aria-label={item.alt} />
                        : <img src={item.src} alt={item.alt} loading={index === 0 ? "eager" : "lazy"} decoding="async" />}
                      {item.placeholder && <span className="gallery-placeholder-label">Illustrative placeholder</span>}
                      <span className="gallery-caption"><span>{item.alt}</span><Icon name={item.video ? "play" : "expand"} /></span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="gallery-empty-event">
                <Icon name="image" />
                <div><strong>Event photos have not been added yet.</strong><p>Gallery content for this event will appear here when available.</p></div>
              </div>
            )}
          </section>
        ))}
        {uploadedImages.length > 0 && (
          <section className="gallery-event-section" aria-labelledby="gallery-community">
            <div className="gallery-event-heading"><div><span className="eyebrow">Community moments</span><h2 id="gallery-community">More from TechAlfa</h2></div></div>
            <div className="gallery-grid">
              {uploadedImages.map((item, index) => {
                const imageIndex = builtInGalleryItems.length + index;
                return (
                  <button className="gallery-item" type="button" key={item.id} onClick={(event) => { openerRef.current = event.currentTarget; setActiveIndex(imageIndex); }} aria-label={`View image: ${item.alt || "TechAlfa community photo"}`}>
                    <img src={item.url} alt={item.alt || "TechAlfa community photo"} loading="lazy" decoding="async" />
                    <span className="gallery-caption"><span>{item.alt || "TechAlfa community photo"}</span><Icon name="expand" /></span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
        <Link className="text-link gallery-back-link" to="/events"><Icon name="arrow" /> Back to Events</Link>
      </section>
      {activeItem && (
        <div className="lightbox-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveIndex(null); }}>
          <section className="lightbox" role="dialog" aria-modal="true" aria-label={`${activeItem.eventTitle} image viewer`}>
            <button className="lightbox-close" type="button" aria-label="Close preview" onClick={() => setActiveIndex(null)}><Icon name="close" /></button>
            {activeItem.video
              ? <video src={activeItem.video} poster={activeItem.poster} controls autoPlay />
              : <img src={activeItem.src} alt={activeItem.alt} />}
            {galleryItems.length > 1 && (
              <>
                <button className="lightbox-step lightbox-previous" type="button" aria-label="Previous image" onClick={previous}><Icon name="arrow" /></button>
                <button className="lightbox-step lightbox-next" type="button" aria-label="Next image" onClick={next}><Icon name="arrow" /></button>
              </>
            )}
            <div className="lightbox-caption">
              <span><strong>{activeItem.eventTitle}</strong><small>{activeItem.eventDate} · {activeItem.alt}</small></span>
              {activeItem.eventId && <Link to={`/events/${activeItem.eventId}`} onClick={() => setActiveIndex(null)}>Event details <Icon name="arrow" /></Link>}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
