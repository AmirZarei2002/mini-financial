import "./globals.css";

export const metadata = { title: "مدیریت مالی شخصی" };

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
