"use client";

import { useEffect, useState } from "react";

const LINKS = [
  { href: "#services", label: "خدمات" },
  { href: "#about", label: "درباره ما" },
  { href: "#process", label: "روند کار" },
  { href: "#work", label: "نمونه‌کارها" },
  { href: "#contact", label: "تماس" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 40);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <header className={`navbar-savers ${scrolled ? "scrolled" : ""}`}>
        <div className="container-savers nav-inner">
          <a href="#home" className="brand-mark">
            <span className="dot" />
            Savers
          </a>

          <ul className="nav-links">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>

          <a href="#contact" className="btn-sprout d-none d-lg-inline-flex">
            درخواست مشاوره
          </a>

          <button
            className="nav-toggle"
            aria-label="باز کردن منو"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${open ? "open" : ""}`}>
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <a href="#contact" className="btn-sprout" onClick={() => setOpen(false)}>
          درخواست مشاوره
        </a>
      </div>
    </>
  );
}
