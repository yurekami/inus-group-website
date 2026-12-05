"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../i18n";

const OFFICES = [
  { id: "seoul", zone: "Asia/Seoul" },
  { id: "singapore", zone: "Asia/Singapore" },
  { id: "irvine", zone: "America/Los_Angeles" },
  { id: "raleigh", zone: "America/New_York" },
] as const;

const formatTime = (zone: string, now: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: zone,
  }).format(now);

export function OfficeClocks() {
  const { t } = useLanguage();
  // Rendered after mount so server and browser never disagree on the time.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <dl className="clocks" aria-label={t.hero.localTime}>
      {OFFICES.map((o) => (
        <div key={o.id} className="clock">
          <dt>{t.cities[o.id]}</dt>
          <dd>{now ? formatTime(o.zone, now) : "--:--"}</dd>
        </div>
      ))}
    </dl>
  );
}
