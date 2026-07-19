"use client";

import { useEffect, useRef } from "react";
import Reveal from "./Reveal";

const STEPS = [
  {
    n: "۰۱",
    title: "کاشت — کشف و استراتژی",
    text: "شناخت برند، مخاطب و بازار؛ کاشتن اولین بذر یک مسیر دیجیتال هدفمند.",
  },
  {
    n: "۰۲",
    title: "ریشه‌دوانی — طراحی و معماری",
    text: "طراحی تجربه‌ی کاربری، هویت بصری و ساختار فنی وب‌سایت یا اپلیکیشن.",
  },
  {
    n: "۰۳",
    title: "رشد — تولید و توسعه",
    text: "کدنویسی، فیلم‌برداری، ادیت تصویر و ویدیو؛ ساخته‌شدن محصول نهایی.",
  },
  {
    n: "۰۴",
    title: "شکوفایی — انتشار و رشد مستمر",
    text: "راه‌اندازی، سئو و کمپین‌های دیجیتال مارکتینگ برای رشد پیوسته‌ی برند.",
  },
];

export default function Process() {
  const lineRef = useRef(null);

  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add("grown");
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="process" className="section">
      <div className="container-savers">
        <Reveal>
          <span className="eyebrow">روند کار</span>
          <h2 className="section-title">چرخه‌ی رشد در چهار گام</h2>
        </Reveal>

        <div className="process-row mt-5">
          <div className="process-line" ref={lineRef} />
          <div className="row g-4">
            {STEPS.map((s, i) => (
              <div className="col-12 col-md-6 col-lg-3" key={s.n}>
                <Reveal delay={i * 110}>
                  <div className="process-step">
                    <div className="process-dot">{i + 1}</div>
                    <h4>{s.title}</h4>
                    <p>{s.text}</p>
                  </div>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
