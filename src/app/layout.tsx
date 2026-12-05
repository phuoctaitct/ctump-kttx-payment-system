import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CTUMP – Hệ thống Quản lý Hồ sơ Thanh toán Tiền chấm KTTX",
  description:
    "Hệ thống kê khai, kiểm tra, xác nhận và kết xuất hồ sơ thanh toán tiền chấm kiểm tra thường xuyên – Trường Đại học Y Dược Cần Thơ.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
