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
  title: "CTUMP – Hệ thống Quản lý Thanh toán Chấm KTTX và TH",
  description:
    "Hệ thống kê khai, kiểm tra, xác nhận và kết xuất hồ sơ thanh toán tiền chấm kiểm tra thường xuyên (KTTX) và chấm thi Thực hành (TH) – Trường Đại học Y Dược Cần Thơ.",
  icons: {
    icon: "/ctump-logo.png",
    shortcut: "/ctump-logo.png",
    apple: "/ctump-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen bg-[#f4f7fb] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
