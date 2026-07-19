export default function Footer() {
  return (
    <footer className="footer-savers">
      <div className="container-savers">
        <div className="footer-grid">
          <div>
            <a href="#home" className="brand-mark mb-3 d-inline-flex">
              <span className="dot" />
              Savers
            </a>
            <p style={{ maxWidth: 320 }}>
              استودیوی دیجیتال Savers؛ از طراحی و توسعه تا تولید محتوا و رشد
              آنلاین، همراه برند شما در مسیر رویش.
            </p>
          </div>

          <div>
            <h5>خدمات</h5>
            <ul className="footer-links">
              <li><a href="#services">طراحی و توسعه وب</a></li>
              <li><a href="#services">توسعه اپلیکیشن</a></li>
              <li><a href="#services">فیلم‌برداری و تدوین</a></li>
              <li><a href="#services">سئو و دیجیتال مارکتینگ</a></li>
            </ul>
          </div>

          <div>
            <h5>شرکت</h5>
            <ul className="footer-links">
              <li><a href="#about">درباره ما</a></li>
              <li><a href="#work">نمونه‌کارها</a></li>
              <li><a href="#process">روند کار</a></li>
              <li><a href="#contact">تماس با ما</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Savers Studio. تمامی حقوق محفوظ است.</span>
          <span>ساخته‌شده با ❤ و کمی جنگل</span>
        </div>
      </div>
    </footer>
  );
}
