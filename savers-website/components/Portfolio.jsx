import Reveal from "./Reveal";

const WORKS = [
  { tag: "طراحی وب", name: "پلتفرم فروشگاهی اطلس" },
  { tag: "اپلیکیشن", name: "اپ سلامت هم‌گام" },
  { tag: "فیلم‌برداری", name: "مستند برند کوهسار" },
  { tag: "ادیت ویدیو", name: "کمپین تیزر نارون" },
  { tag: "ادیت تصویر", name: "کاتالوگ محصولات بامو" },
  { tag: "سئو و مارکتینگ", name: "رشد ارگانیک فروشگاه یاس" },
];

export default function Portfolio() {
  return (
    <section id="work" className="section">
      <div className="container-savers">
        <Reveal>
          <span className="eyebrow">نمونه‌کارها</span>
          <h2 className="section-title">چند نمونه از جنگلی که با هم کاشتیم</h2>
        </Reveal>

        <div className="row g-4 mt-3">
          {WORKS.map((w, i) => (
            <div className="col-12 col-md-6 col-lg-4" key={w.name}>
              <Reveal delay={i * 80}>
                <div className="work-card">
                  <div className="work-glow" />
                  <div className="work-veil">
                    <div>
                      <div className="work-tag">{w.tag}</div>
                      <div className="work-name">{w.name}</div>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
