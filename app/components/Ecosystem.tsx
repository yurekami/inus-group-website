"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "../i18n";

const CENTER = 300;
const RING = 230;
const HUB = 92;

// Five companies placed evenly around the group at the centre.
const nodes = Array.from({ length: 5 }, (_, i) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return {
    x: CENTER + RING * cos,
    y: CENTER + RING * sin,
    hx: CENTER + HUB * cos,
    hy: CENTER + HUB * sin,
    lx: CENTER + (RING + 30) * cos,
    ly: CENTER + (RING + 30) * sin,
    anchor: (Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "start" : "end") as
      | "middle"
      | "start"
      | "end",
  };
});

export function Ecosystem() {
  const { t, locale } = useLanguage();
  const figureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = figureRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="section section-light eco">
      <div className="container eco-grid">
        <div ref={figureRef} className="eco-figure">
          <svg
            viewBox="-130 -20 860 640"
            role="img"
            aria-label={t.subsidiaries.description}
          >
            <circle className="eco-ring" cx={CENTER} cy={CENTER} r={RING} />
            {nodes.map((n, i) => (
              <g key={i}>
                <line
                  className="eco-line"
                  x1={n.x}
                  y1={n.y}
                  x2={n.hx}
                  y2={n.hy}
                  pathLength={1}
                  style={{ transitionDelay: `${i * 0.12}s` }}
                />
                <circle className="eco-pulse" r="4">
                  <animateMotion
                    dur="2.8s"
                    begin={`${i * 0.56}s`}
                    repeatCount="indefinite"
                    path={`M${n.x},${n.y} L${n.hx},${n.hy}`}
                  />
                </circle>
                <circle className="eco-node" cx={n.x} cy={n.y} r="7" />
                <text
                  className="eco-label"
                  x={n.lx}
                  y={n.ly}
                  textAnchor={n.anchor}
                  dominantBaseline="middle"
                >
                  {t.subsidiaries.companies[i].label}
                </text>
              </g>
            ))}
            <circle className="eco-hub" cx={CENTER} cy={CENTER} r={HUB} />
            <image
              href="/inus-logo-white.svg"
              x={CENTER - 58}
              y={CENTER - 15}
              width="116"
              height="30"
            >
              <title>{locale === "ko" ? "이너스 그룹" : "INUS Group"}</title>
            </image>
          </svg>
        </div>

        <div className="eco-copy">
          <h2 className="display">
            {t.ecosystem.title} {t.ecosystem.titleHighlight}
          </h2>
          <p className="lede">{t.ecosystem.description}</p>

          <div className="eco-features">
            {t.ecosystem.features.map((feature) => (
              <div key={feature.title} className="eco-feature">
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            ))}
          </div>

          <a href="#contact" className="btn btn-dark">
            {t.ecosystem.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
