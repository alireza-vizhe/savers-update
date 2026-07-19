import "./globals.css";

export const metadata = {
  title: "Savers | استودیوی دیجیتال و تولید محتوا",
  description:
    "Savers — طراحی وب و اپلیکیشن، فیلم‌برداری، تدوین و ادیت تصویر و ویدیو، سئو و دیجیتال مارکتینگ. جایی که ایده‌ها مثل جنگل رشد می‌کنند.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="true"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
