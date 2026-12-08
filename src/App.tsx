import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase, type EventWithCount } from "./supabase";
import { EventCard } from "./EventCard";
import { RegisterModal } from "./RegisterModal";
import { Hero } from "./Hero";
import { formatEventDate } from "./utils";

type CategoryFilter = "All" | string;
type SortMode = "soon" | "popular";

export default function App() {
  const [events, setEvents] = useState<EventWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<CategoryFilter>("All");
  const [sortMode, setSortMode] = useState<SortMode>("soon");
  const [query, setQuery] = useState("");
  const [activeEvent, setActiveEvent] = useState<EventWithCount | null>(null);
  const [registeredEvents, setRegisteredEvents] = useState<Set<string>>(
    () => new Set(JSON.parse(localStorage.getItem("wc-registered") ?? "[]")),
  );

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [{ data: eventData, error: eventsError }, { data: counts, error: countsError }] =
      await Promise.all([
        supabase.from("events").select("*").order("starts_at", { ascending: true }),
        supabase.from("event_registration_counts").select("event_id, registration_count"),
      ]);

    if (eventsError || countsError) {
      setError("We couldn't load the events right now. Please try again.");
      setLoading(false);
      return;
    }

    const countsByEvent = new Map(
      (counts ?? []).map((c) => [c.event_id, c.registration_count]),
    );
    setEvents(
      (eventData ?? []).map((e) => ({
        ...e,
        registration_count: countsByEvent.get(e.id) ?? 0,
      })),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    localStorage.setItem(
      "wc-registered",
      JSON.stringify([...registeredEvents]),
    );
  }, [registeredEvents]);

  const categories = useMemo(
    () => ["All", ...new Set(events.map((e) => e.category))],
    [events],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = events.filter((e) => {
      if (category !== "All" && e.category !== category) return false;
      if (
        q &&
        !(
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q)
        )
      )
        return false;
      return true;
    });
    return filtered.sort((a, b) => {
      if (sortMode === "popular") {
        return (
          b.registration_count / b.capacity - a.registration_count / a.capacity
        );
      }
      return a.starts_at.localeCompare(b.starts_at);
    });
  }, [events, category, query, sortMode]);

  const handleRegistered = (eventId: string) => {
    setRegisteredEvents((prev) => new Set(prev).add(eventId));
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? { ...e, registration_count: e.registration_count + 1 }
          : e,
      ),
    );
  };

  const totalUpcoming = events.length;
  const nextEvent = events[0];

  return (
    <div className="app">
      <Hero
        totalUpcoming={totalUpcoming}
        nextEventDate={nextEvent ? formatEventDate(nextEvent.starts_at) : null}
      />

      <main className="container">
        <div className="toolbar">
          <div className="filter-row" role="tablist" aria-label="Event category">
            {categories.map((c) => (
              <button
                key={c}
                className={`chip ${category === c ? "chip-active" : ""}`}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="toolbar-right">
            <input
              className="search"
              type="search"
              placeholder="Search events…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search events"
            />
            <select
              className="sort"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label="Sort events"
            >
              <option value="soon">Soonest first</option>
              <option value="popular">Filling up fast</option>
            </select>
          </div>
        </div>

        {loading && <p className="status">Loading events…</p>}

        {!loading && error && (
          <div className="status status-error">
            <p>{error}</p>
            <button className="btn btn-secondary" onClick={loadEvents}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && visible.length === 0 && (
          <p className="status">
            No events match your search. Try a different category or keyword.
          </p>
        )}

        {!loading && !error && visible.length > 0 && (
          <div className="event-grid">
            {visible.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                registered={registeredEvents.has(event.id)}
                onRegister={() => setActiveEvent(event)}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>Westbrook College Events</span>
          <span>Student Union Building · events@westbrook.edu</span>
        </div>
      </footer>

      {activeEvent && (
        <RegisterModal
          event={activeEvent}
          onClose={() => setActiveEvent(null)}
          onRegistered={() => {
            handleRegistered(activeEvent.id);
            setActiveEvent(null);
          }}
        />
      )}
    </div>
  );
}
