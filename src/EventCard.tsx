import type { EventWithCount } from "./supabase";
import { categoryStyle, formatEventDate, formatEventTime } from "./utils";

interface EventCardProps {
  event: EventWithCount;
  registered: boolean;
  onRegister: () => void;
}

export function EventCard({ event, registered, onRegister }: EventCardProps) {
  const spotsLeft = Math.max(event.capacity - event.registration_count, 0);
  const fillPct = Math.min(
    Math.round((event.registration_count / event.capacity) * 100),
    100,
  );
  const isPast = new Date(event.starts_at) < new Date();
  const nearlyFull = spotsLeft > 0 && fillPct >= 80;
  const style = categoryStyle(event.category);

  return (
    <article className="card">
      <div className="card-media">
        {event.image_url ? (
          <img src={event.image_url} alt="" loading="lazy" />
        ) : (
          <div className="card-media-fallback">{event.category}</div>
        )}
        <span
          className="badge"
          style={{ backgroundColor: style.bg, color: style.text }}
        >
          {event.category}
        </span>
        {isPast && <span className="badge badge-past">Past event</span>}
      </div>

      <div className="card-body">
        <p className="card-when">
          {formatEventDate(event.starts_at)} · {formatEventTime(event.starts_at)}
        </p>
        <h3 className="card-title">{event.title}</h3>
        <p className="card-desc">{event.description}</p>
        <p className="card-location">{event.location}</p>

        <div className="card-capacity">
          <div className="capacity-bar" aria-hidden="true">
            <div
              className={`capacity-fill ${nearlyFull ? "capacity-nearly" : ""}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
          <p className="capacity-label">
            {spotsLeft === 0
              ? "Fully booked"
              : `${spotsLeft} of ${event.capacity} spots left`}
          </p>
        </div>

        <button
          className={`btn btn-primary ${registered ? "btn-registered" : ""} ${
            spotsLeft === 0 || isPast ? "btn-disabled" : ""
          }`}
          disabled={registered || spotsLeft === 0 || isPast}
          onClick={onRegister}
        >
          {registered
            ? "You're registered"
            : spotsLeft === 0
              ? "Fully booked"
              : isPast
                ? "Event has passed"
                : "Register"}
        </button>
      </div>
    </article>
  );
}
