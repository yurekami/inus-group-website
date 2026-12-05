"use client";

import { useLanguage } from "../i18n";
import { subsidiaryUrls } from "./Subsidiaries";

export function Footer() {
  const { t, locale } = useLanguage();

  const quickLinks = [
    { label: t.footer.links.about, href: "#about" },
    { label: t.footer.links.subsidiaries, href: "#subsidiaries" },
    { label: t.footer.links.contact, href: "#contact" },
  ];

  const legalLinks = [
    t.footer.links.privacyPolicy,
    t.footer.links.termsOfService,
    t.footer.links.cookiePolicy,
    t.footer.links.sustainabilityReport,
    t.footer.links.esgCommitment,
  ];

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <img
              src="/inus-logo-white.svg"
              alt={locale === "ko" ? "이너스 그룹" : "INUS Group"}
              width={155}
              height={40}
            />
            <p>{t.footer.tagline}</p>
          </div>

          <nav className="footer-column" aria-label={t.footer.quickLinks}>
            <h4>{t.footer.quickLinks}</h4>
            <ul>
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-column" aria-label={t.footer.ourSubsidiaries}>
            <h4>{t.footer.ourSubsidiaries}</h4>
            <ul>
              {t.subsidiaries.companies.map((sub, index) => (
                <li key={sub.name}>
                  <a
                    href={subsidiaryUrls[index]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {sub.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="footer-column" aria-label={t.footer.legal}>
            <h4>{t.footer.legal}</h4>
            <ul>
              {legalLinks.map((label) => (
                <li key={label}>
                  <a href="#">{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <p className="footer-copyright">
          &copy; {new Date().getFullYear()} {t.footer.copyright}
        </p>
      </div>

      <p className="footer-wordmark" aria-hidden="true">
        INUS GROUP
      </p>
    </footer>
  );
}
