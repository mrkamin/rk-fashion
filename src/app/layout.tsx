import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "RK Brand | فروشگاه رسمی برند لباس RK",
  description:
    "جدیدترین کالکشن لباس‌های برند RK با کیفیت عالی و سفارش مستقیم از طریق واتس‌اپ در افغانستان",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`${vazirmatn.className} antialiased min-h-screen`}>
        {children}
      </body>
    </html>
  );
}