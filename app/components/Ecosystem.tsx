"use client";

import Image from "next/image";
import { useLanguage } from "../i18n";

const alt = {
  en: "Aerial view at dusk of a port district on one island: container terminal, logistics hub, offices and housing",
  ko: "해 질 녘 하늘에서 본 항만 지구. 컨테이너 터미널, 물류 허브, 오피스와 주거가 하나의 섬에 모여 있다",
};

export function Ecosystem() {
  const { t, locale } = useLanguage();

  return (
    <section className="section section-light eco">
      <div className="container">
        {/* Shown whole, at the picture's own proportions */}
        <Image
          src="/ecosystem.jpg"
          alt={alt[locale]}
          width={1672}
          height={941}
          sizes="(max-width: 1440px) 100vw, 1440px"
          style={{ display: "block", width: "100%", height: "auto" }}
        />

        <div
          className="eco-grid"
          style={{ alignItems: "start", marginTop: "clamp(2.5rem, 6vw, 5rem)" }}
        >
          <div className="eco-copy">
            <h2 className="display">
              {t.ecosystem.title} {t.ecosystem.titleHighlight}
            </h2>
            <p className="lede">{t.ecosystem.description}</p>
            <a
              href="#contact"
              className="btn btn-dark"
              style={{ marginTop: "2rem" }}
            >
              {t.ecosystem.cta}
            </a>
          </div>

          <div className="eco-features" style={{ margin: 0 }}>
            {t.ecosystem.features.map((feature) => (
              <div key={feature.title} className="eco-feature">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
