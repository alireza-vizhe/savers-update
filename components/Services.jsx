import Reveal from "./Reveal";

const SERVICES = [
  {
    title: "طراحی و توسعه وب",
    text: "وب‌سایت‌های سریع، مدرن و واکنش‌گرا با تجربه‌ی کاربری‌ای که کاربر را نگه می‌دارد.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    title: "توسعه اپلیکیشن",
    text: "اپلیکیشن‌های iOS و اندروید با عملکردی روان، از ایده تا انتشار در استور.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <rect x="6" y="2.5" width="12" height="19" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
        <path d="M10.5 18.3h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "فیلم‌برداری",
    text: "تولید محتوای تصویری حرفه‌ای برای برند، تبلیغات و شبکه‌های اجتماعی.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <rect x="2.5" y="6" width="13" height="12" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
        <path d="M15.5 10.2 21 7.5v9l-5.5-2.7" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "ادیت تصویر",
    text: "رتوش و ترکیب‌بندی حرفه‌ای عکس؛ همان حس برند شما، فقط درخشان‌تر.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <rect x="2.5" y="4.5" width="19" height="15" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="8.5" cy="10" r="1.7" stroke="currentColor" strokeWidth="1.6" />
        <path d="m4 17 5-4.5 3.2 2.8L17.5 10 21 13.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "ادیت ویدیو",
    text: "تدوین، رنگ‌آمیزی و صداگذاری ویدیو با ریتمی که مخاطب را تا انتها نگه می‌دارد.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M8 4 5 20M17 4l-3 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="2.5" y="4" width="19" height="16" rx="2.2" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    title: "سئو و دیجیتال مارکتینگ",
    text: "رشد ارگانیک و کمپین‌های هدفمند برای دیده‌شدن در جایی که مشتری شماست.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
        <path d="M3 19h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M5 19V11m6 8V6m6 13v-9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="m4 8 5-4 4 3 7-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export default function Services() {
  return (
    <section id="services" className="section">
      <div className="container-savers">
        <Reveal>
          <span className="eyebrow">خدمات</span>
          <h2 className="section-title">
            شش شاخه، یک ریشه؛ همه‌ی چیزی که برند شما برای رشد لازم دارد
          </h2>
          <p className="section-lead">
            از اولین خط کد تا آخرین قاب ویدیو، تیم Savers مسیر دیجیتال برند شما
            را از پایه تا شکوفایی همراهی می‌کند.
          </p>
        </Reveal>

        <div className="row g-4 mt-3">
          {SERVICES.map((s, i) => (
            <div className="col-12 col-md-6 col-lg-4" key={s.title}>
              <Reveal delay={i * 90} className="h-100">
                <div className="grove-card">
                  <span className="grove-index">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="grove-icon">{s.icon}</div>
                  <h3 className="grove-title">{s.title}</h3>
                  <p className="grove-text">{s.text}</p>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
