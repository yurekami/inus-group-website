"use client";

import { useLanguage } from "../i18n";
import { Illuminate } from "./Illuminate";

export function About() {
  const { t } = useLanguage();

  return (
    <section id="about" className="section about">
      <div className="container">
        <h2 className="display about-title">
          <span>{t.about.title}</span>{" "}
          <span>
            {t.about.titleLine2} {t.about.titleHighlight}
          </span>
        </h2>

        <Illuminate text={t.about.description} className="statement" />

        <dl className="stats">
          {t.stats.map((s) => (
            <div key={s.label} className="stat">
              <dd>{s.value}</dd>
              <dt>{s.label}</dt>
            </div>
          ))}
        </dl>

        <div className="pillars">
          {t.about.pillars.map((pillar) => (
            <article key={pillar.title} className="pillar">
              <h3>{pillar.title}</h3>
              <p>{pillar.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
