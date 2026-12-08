interface HeroProps {
  totalUpcoming: number;
  nextEventDate: string | null;
}

export function Hero({ totalUpcoming, nextEventDate }: HeroProps) {
  return (
    <header className="hero">
      <div className="container hero-inner">
        <p className="hero-eyebrow">Westbrook College</p>
        <h1 className="hero-title">
          What will you
          <br />
          show up for?
        </h1>
        <p className="hero-sub">
          Explore everything happening at Westbrook — concerts, career fairs,
          sports sign-ups and more. Reserve your spot in seconds.
          {nextEventDate
            ? ` The next one is ${nextEventDate}, and there are ${totalUpcoming} upcoming events to explore.`
            : " Browse what's coming up on campus."}
        </p>
      </div>
    </header>
  );
}
