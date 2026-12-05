"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLanguage } from "../i18n";

gsap.registerPlugin(ScrollTrigger);

const images = [
  "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=1920&q=80",
  "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920&q=80",
  "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1920&q=80",
  "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=1920&q=80",
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920&q=80",
];

export const subsidiaryUrls = [
  "https://www.inuslogistics.com/main/",
  "https://inuslabs.com/",
  "https://www.inusfinance.com/",
  "https://www.inustradepartners.com/",
  "https://www.inusproperty.com/",
];

const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

export function Subsidiaries() {
  const { t } = useLanguage();
  const stackRef = useRef<HTMLDivElement>(null);
  const total = t.subsidiaries.companies.length;

  // Each photograph settles from a slight zoom as its panel slides in.
  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      stack.querySelectorAll<HTMLElement>(".sub-panel").forEach((panel) => {
        gsap.fromTo(
          panel.querySelector(".sub-media"),
          { scale: 1.2 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: panel,
              start: "top bottom",
              end: "top top",
              scrub: true,
            },
          }
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="subsidiaries" className="subs">
      <div className="section subs-intro">
        <div className="container">
          <h2 className="display">
            {t.subsidiaries.title} {t.subsidiaries.titleHighlight}
          </h2>
          <p className="lede">{t.subsidiaries.description}</p>
        </div>
      </div>

      <div ref={stackRef} className="subs-stack">
        {t.subsidiaries.companies.map((sub, index) => (
          <article key={sub.name} className="sub-panel">
            <div className="sub-media">
              <Image
                src={images[index]}
                alt=""
                fill
                sizes="100vw"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className="sub-body">
              <p className="sub-meta">
                <span>{sub.label}</span>
                <span aria-hidden="true">
                  {index + 1} / {total}
                </span>
              </p>
              <h3 className="sub-name">{sub.name}</h3>
              <p className="sub-desc">{sub.description}</p>
              <ul className="sub-features">
                {sub.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <a
                href={subsidiaryUrls[index]}
                className="btn btn-outline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t.subsidiaries.visit} {domainOf(subsidiaryUrls[index])}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
