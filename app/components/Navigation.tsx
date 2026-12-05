"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../i18n";

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { locale, toggleLocale, t } = useLanguage();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const links = [
    { href: "#about", label: t.nav.about },
    { href: "#subsidiaries", label: t.nav.subsidiaries },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <header
      className={`nav${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
    >
      <a href="#top" className="nav-logo" onClick={() => setOpen(false)}>
        <img
          src="/inus-logo-white.svg"
          alt={locale === "ko" ? "이너스 그룹" : "INUS Group"}
          width={124}
          height={32}
        />
      </a>

      <nav className="nav-links" aria-label="Primary">
        {links.map((l) => (
          <a key={l.href} href={l.href} className="nav-link">
            {l.label}
          </a>
        ))}
      </nav>

      <div className="nav-tools">
        <button
          type="button"
          className="nav-lang"
          onClick={toggleLocale}
          aria-label={t.nav.switchLanguage}
        >
          {locale === "en" ? "KO" : "EN"}
        </button>
        <button
          type="button"
          className="nav-burger"
          aria-expanded={open}
          aria-controls="nav-menu"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </div>

      <div id="nav-menu" className="nav-menu" hidden={!open}>
        {links.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
      </div>
    </header>
  );
}
