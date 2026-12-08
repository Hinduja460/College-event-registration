import { useEffect, useRef, useState } from "react";
import { supabase, type EventWithCount } from "./supabase";
import { formatEventDate, formatEventTime, isValidEmail } from "./utils";

interface RegisterModalProps {
  event: EventWithCount;
  onClose: () => void;
  onRegistered: () => void;
}

type SubmitState = "idle" | "submitting" | "done";

export const SPORT_OPTIONS = [
  "Basketball",
  "Soccer",
  "Volleyball",
  "Flag Football",
  "Tennis",
  "Swimming",
] as const;

export function RegisterModal({
  event,
  onClose,
  onRegistered,
}: RegisterModalProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [sportChoice, setSportChoice] = useState<string>("");
  const [state, setState] = useState<SubmitState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage("Please enter your full name.");
      return;
    }
    if (!isValidEmail(email.trim())) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    setState("submitting");
    const { error } = await supabase.from("registrations").insert({
      event_id: event.id,
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      ...(sportChoice ? { sport_choice: sportChoice } : {}),
    });

    if (error) {
      if (error.code === "23505") {
        setErrorMessage(
          "This email is already registered for the event. Try a different one.",
        );
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
      setState("idle");
      return;
    }

    setState("done");
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && state !== "submitting") onClose();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        ref={dialogRef}
      >
        {state === "done" ? (
          <div className="modal-success">
            <div className="success-icon" aria-hidden="true">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </div>
            <h2 id="modal-title">You're in!</h2>
            <p>
              We've saved your spot for <strong>{event.title}</strong> on{" "}
              {formatEventDate(event.starts_at)} at{" "}
              {formatEventTime(event.starts_at)}.
            </p>
            <p className="modal-success-note">
              A confirmation will be sent to {email.trim().toLowerCase()}.
            </p>
            <button className="btn btn-primary" onClick={onRegistered}>
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="modal-header">
              <h2 id="modal-title">Register for {event.title}</h2>
              <button
                className="modal-close"
                onClick={onClose}
                aria-label="Close"
                disabled={state === "submitting"}
              >
                ×
              </button>
            </div>
            <p className="modal-meta">
              {formatEventDate(event.starts_at)} ·{" "}
              {formatEventTime(event.starts_at)} · {event.location}
            </p>
            <form onSubmit={submit} className="modal-form" noValidate>
              <label>
                <span>Full name</span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jordan Lee"
                  autoComplete="name"
                  autoFocus
                />
              </label>
              <label>
                <span>Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan.lee@westbrook.edu"
                  autoComplete="email"
                />
              </label>
              {event.category === "Sports" && (
                <label>
                  <span>Which sport would you like to play?</span>
                  <select
                    value={sportChoice}
                    onChange={(e) => setSportChoice(e.target.value)}
                  >
                    <option value="">Choose a sport…</option>
                    {SPORT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {errorMessage && <p className="form-error">{errorMessage}</p>}
              <button
                type="submit"
                className="btn btn-primary"
                disabled={state === "submitting"}
              >
                {state === "submitting" ? "Registering…" : "Confirm registration"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
