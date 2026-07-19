"use client";

import { useState } from "react";
import Reveal from "./Reveal";

export default function Contact() {
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <section id="contact" className="section">
      <div className="container-savers">
        <Reveal>
          <span className="eyebrow">تماس با ما</span>
          <h2 className="section-title">بذر پروژه‌ی بعدی‌تان را با ما بکارید</h2>
          <p className="section-lead">
            فرم زیر را پر کنید یا مستقیم پیام بدهید؛ ظرف کمتر از ۲۴ ساعت
            پاسخ می‌دهیم.
          </p>
        </Reveal>

        <div className="row g-5 mt-2">
          <div className="col-lg-7">
            <Reveal>
              <div className="contact-panel">
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <input
                        className="form-control-savers"
                        placeholder="نام و نام خانوادگی"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <input
                        className="form-control-savers"
                        type="email"
                        placeholder="ایمیل"
                        required
                      />
                    </div>
                    <div className="col-12">
                      <select className="form-control-savers" defaultValue="">
                        <option value="" disabled>
                          خدمت مورد نظر را انتخاب کنید
                        </option>
                        <option>طراحی و توسعه وب</option>
                        <option>توسعه اپلیکیشن</option>
                        <option>فیلم‌برداری</option>
                        <option>ادیت تصویر</option>
                        <option>ادیت ویدیو</option>
                        <option>سئو و دیجیتال مارکتینگ</option>
                      </select>
                    </div>
                    <div className="col-12">
                      <textarea
                        className="form-control-savers"
                        placeholder="کمی درباره پروژه‌تان بگویید..."
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn-sprout mt-2">
                    {sent ? "پیام ارسال شد ✓" : "ارسال پیام"}
                  </button>
                </form>
              </div>
            </Reveal>
          </div>

          <div className="col-lg-5">
            <Reveal delay={120}>
              <div className="contact-panel h-100">
                <h5 className="text-gold mb-3">راه‌های ارتباطی</h5>
                <p className="mb-3">تهران، خیابان ولیعصر، ساختمان سبز</p>
                <p className="mb-3" dir="ltr">
                  hello@savers.studio
                </p>
                <p dir="ltr">+98 21 0000 0000</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
