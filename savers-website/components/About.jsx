"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Reveal from "./Reveal";

const STATS = [
  { value: 120, suffix: "+", label: "پروژه‌ی به ثمر رسیده" },
  { value: 45, suffix: "+", label: "برند همراه ما" },
  { value: 8, suffix: "", label: "سال تجربه‌ی رشد" },
  { value: 97, suffix: "%", label: "رضایت مشتریان" },
];

export default function About() {
  const statsRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = statsRef.current;
    if (!root) return;

    const nums = root.querySelectorAll("[data-count]");
    const trigger = ScrollTrigger.create({
      trigger: root,
      start: "top 80%",
      once: true,
      onEnter: () => {
        nums.forEach((el) => {
          const target = parseFloat(el.dataset.count);
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.8,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = Math.round(obj.val).toString();
            },
          });
        });
      },
    });

    return () => trigger.kill();
  }, []);

  return (
    <section id="about" className="section">
      <div className="container-savers">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <Reveal>
              <span className="eyebrow">درباره Savers</span>
              <h2 className="section-title">
                مثل جنگل رشد می‌کنیم؛ آرام، ریشه‌دار و پایدار
              </h2>
              <p className="section-lead">
                Savers از دل این باور شکل گرفت که یک برند دیجیتال قوی، مثل یک
                درخت است: ریشه‌ای محکم از استراتژی، تنه‌ای از طراحی و توسعه‌ی
                اصولی، و شاخه‌هایی از محتوا، تصویر و رشد که هر روز گسترده‌تر
                می‌شوند. ما به جای راه‌حل‌های یک‌شبه، مسیر رشد بلندمدت شما را
                طراحی می‌کنیم.
              </p>
            </Reveal>
          </div>

          <div className="col-lg-6">
            <div className="row g-4" ref={statsRef}>
              {STATS.map((s, i) => (
                <div className="col-6" key={s.label}>
                  <Reveal delay={i * 90}>
                    <div className="stat-block">
                      <div className="stat-num">
                        <span data-count={s.value}>0</span>
                        <span>{s.suffix}</span>
                      </div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  </Reveal>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
