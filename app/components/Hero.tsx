"use client";

import dynamic from "next/dynamic";
import { useLanguage } from "../i18n";
import { OfficeClocks } from "./OfficeClocks";

const Globe = dynamic(() => import("./Globe"), { ssr: false });

const CITY_COORDS = [
  { id: "seoul", lat: 37.52, lng: 126.93 },
  { id: "singapore", lat: 1.3, lng: 103.84 },
  { id: "irvine", lat: 33.68, lng: -117.83 },
  { id: "raleigh", lat: 35.83, lng: -78.61 },
] as const;

export function Hero() {
  const { t } = useLanguage();

  const cities = CITY_COORDS.map((c) => ({ ...c, label: t.cities[c.id] }));

  return (
    <section id="top" className="hero">
      <div className="hero-globe">
        <Globe cities={cities} />
      </div>

      <div className="hero-inner">
        <h1 className="hero-title">
          {t.hero.titleLines.map((line) => (
            <span key={line} className="hero-line">
              <span>{line}</span>
            </span>
          ))}
        </h1>

        <div className="hero-foot">
          <p className="hero-subtitle">{t.hero.subtitle}</p>
          <div className="hero-cta">
            <a href="#subsidiaries" className="btn btn-primary">
              {t.hero.cta.primary}
            </a>
            <a href="#contact" className="btn btn-outline">
              {t.hero.cta.secondary}
            </a>
          </div>
        </div>
      </div>

      <div className="hero-bar">
        <OfficeClocks />
      </div>
    </section>
  );
}
