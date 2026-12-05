"use client";

import * as React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
  FileSpreadsheet,
  LayoutDashboard,
  ClipboardCheck,
  GraduationCap,
  Settings2,
  Stethoscope,
  Globe2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  const [oauthNotice, setOauthNotice] = React.useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb] lg:flex-row">
      {/* Cột trái: Nhận diện Trường Đại học Y Dược Cần Thơ kèm Logo chính thức */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-ctump-950 via-ctump-900 to-ctump-800 px-8 py-10 text-white lg:w-[48%] lg:px-14 lg:py-14">
        {/* Trang trí nền nhẹ thanh lịch */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-lg ring-4 ring-white/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/ctump-logo.png"
                alt="Logo Trường Đại học Y Dược Cần Thơ"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-sky-200 uppercase">
                Bộ Y tế
              </p>
              <p className="mt-0.5 text-lg font-bold tracking-tight text-white">
                TRƯỜNG ĐẠI HỌC Y DƯỢC CẦN THƠ
              </p>
              <p className="text-xs text-sky-200/80">
                Can Tho University of Medicine and Pharmacy
              </p>
            </div>
          </div>

          <div className="mt-10 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-sky-100 ring-1 ring-white/20">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Cổng Nghiệp vụ Nội bộ • @ctump.edu.vn
            </span>
            <h1 className="text-2xl leading-snug font-bold tracking-tight sm:text-3xl">
              Hệ thống Quản lý Hồ sơ Thanh toán Chấm KTTX và TH
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-sky-100/85">
              Chuẩn hóa quy trình kê khai, kiểm tra, xác nhận hai cấp (Trưởng Bộ
              môn &amp; Phòng Đào tạo Đại học) và tự động kết xuất bộ biểu mẫu
              thanh toán chấm Kiểm tra thường xuyên (KTTX) và chấm thi Thực hành
              (TH điều kiện/TTCĐ, TH cột điểm riêng, OSCE).
            </p>
          </div>

          {/* 4 thẻ định mức nổi bật */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {[
              { label: "Chấm KTTX", price: "5.000đ" },
              { label: "TH điều kiện / TTCĐ", price: "20.000đ" },
              { label: "TH cột điểm riêng", price: "25.000đ" },
              { label: "Thực hành OSCE", price: "43.000đ" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-white/15 bg-white/8 px-3 py-2.5 backdrop-blur-xs"
              >
                <p className="text-[11px] text-sky-200">{item.label}</p>
                <p className="mt-0.5 text-sm font-bold text-white">{item.price}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                icon: Lock,
                title: "Xác thực Google @ctump.edu.vn",
                desc: "Kiểm tra ID Token, hosted domain và danh mục giảng viên kích hoạt.",
              },
              {
                icon: Building2,
                title: "Phê duyệt 2 cấp minh bạch",
                desc: "Trưởng Bộ môn → Phòng Đào tạo Đại học; lưu đầy đủ lịch sử duyệt.",
              },
              {
                icon: Globe2,
                title: "Hỗ trợ Lớp Ấn Độ (Hệ số ×2)",
                desc: "Tự động nhân hệ số 2 định mức & cho phép nhập định mức thay đổi.",
              },
              {
                icon: FileSpreadsheet,
                title: "Chuẩn bộ biểu mẫu CTUMP",
                desc: "Giấy đề nghị chi tiền, Bảng kê, Mẫu C18-HD & 4 Bảng chiết tính.",
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-400/15 text-sky-200">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">
                      {feat.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-sky-100/75">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 mt-10 flex items-center gap-2 text-xs text-sky-200/75">
          <Stethoscope className="h-3.5 w-3.5" />
          © 2026 Trường Đại học Y Dược Cần Thơ – Hệ thống Thanh toán Chấm KTTX và TH
        </p>
      </div>

      {/* Cột phải: Đăng nhập & Truy cập xem giao diện mẫu */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white p-1 shadow-md ring-2 ring-ctump-100 lg:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/ctump-logo.png"
                alt="Logo CTUMP"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Đăng nhập hệ thống
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Sử dụng tài khoản Google công vụ <strong>@ctump.edu.vn</strong> do
              Trường Đại học Y Dược Cần Thơ cấp.
            </p>
          </div>

          <Card className="shadow-md">
            <CardContent className="space-y-5 p-6">
              <div className="rounded-xl border border-ctump-100 bg-ctump-50/80 p-3.5 text-xs text-ctump-900">
                <p className="flex items-center gap-1.5 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-ctump-700" />
                  Quy định xác thực tài khoản:
                </p>
                <ul className="mt-1.5 list-disc space-y-1 pl-5 text-ctump-800">
                  <li>
                    Chỉ chấp nhận email thuộc tên miền{" "}
                    <strong className="font-mono">@ctump.edu.vn</strong>.
                  </li>
                  <li>
                    Tài khoản đã được Quản trị viên kích hoạt trong cơ sở dữ
                    liệu giảng viên.
                  </li>
                </ul>
              </div>

              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => setOauthNotice(true)}
                className="w-full justify-center gap-3 border-slate-300 bg-white py-5 font-semibold text-slate-800 shadow-xs hover:border-ctump-400 hover:bg-ctump-50/40"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Đăng nhập bằng Google (@ctump.edu.vn)
              </Button>

              {oauthNotice ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-semibold">
                      Google OAuth 2.0 sẽ được kích hoạt ở Giai đoạn 2
                    </p>
                    <p className="mt-1 leading-relaxed">
                      Hệ thống đang ở <strong>Giai đoạn 1 (Giao diện mẫu)</strong>.
                      Bạn có thể chọn trực tiếp một trong 4 vai trò bên dưới để
                      trải nghiệm đầy đủ giao diện Thanh toán Chấm KTTX và TH.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[11px] font-semibold uppercase">
                  <span className="bg-white px-3 text-slate-400">
                    Truy cập xem trước theo vai trò
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Link href="/dashboard">
                  <Button variant="primary" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4" />
                      Giảng viên
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/approvals/head">
                  <Button variant="secondary" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <ClipboardCheck className="h-4 w-4" />
                      Trưởng Bộ môn
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/approvals/training">
                  <Button variant="outline" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-ctump-700" />
                      Phòng Đào tạo
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="outline" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <Settings2 className="h-4 w-4 text-ctump-700" />
                      Quản trị viên
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-slate-500">
            Hỗ trợ kỹ thuật: Phòng Đào tạo Đại học &amp; Tổ CNTT – Trường Đại học Y Dược Cần Thơ
          </p>
        </div>
      </div>
    </div>
  );
}
