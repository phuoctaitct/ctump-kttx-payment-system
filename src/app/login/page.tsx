"use client";

import * as React from "react";
import Link from "next/link";
import {
  GraduationCap,
  ShieldCheck,
  Lock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LoginPage() {
  const [oauthNotice, setOauthNotice] = React.useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Cột trái: Nhận diện Trường Đại học Y Dược Cần Thơ */}
      <div className="relative flex flex-col justify-between bg-ctump-900 px-8 py-10 text-white lg:w-[46%] lg:px-14 lg:py-14">
        <div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/25">
              <GraduationCap className="h-7 w-7 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-widest text-sky-200 uppercase">
                Bộ Y tế
              </p>
              <p className="text-base font-bold tracking-tight text-white">
                TRƯỜNG ĐẠI HỌC Y DƯỢC CẦN THƠ
              </p>
            </div>
          </div>

          <div className="mt-12 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-100 ring-1 ring-white/15">
              <ShieldCheck className="h-3.5 w-3.5" />
              Cổng Nghiệp vụ Nội bộ • @ctump.edu.vn
            </span>
            <h1 className="text-2xl leading-snug font-bold tracking-tight sm:text-3xl">
              Hệ thống Quản lý Hồ sơ Thanh toán Tiền chấm Kiểm tra Thường xuyên
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-sky-100/85">
              Chuẩn hóa quy trình kê khai, kiểm tra, xác nhận hai cấp (Trưởng Bộ
              môn & Phòng Đào tạo) và tự động kết xuất bộ 3 biểu mẫu thanh toán
              theo quy định của Trường Đại học Y Dược Cần Thơ.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {[
              {
                icon: Lock,
                title: "Xác thực Google @ctump.edu.vn",
                desc: "Kiểm tra ID Token, hosted domain và danh sách giảng viên được kích hoạt.",
              },
              {
                icon: Building2,
                title: "Phê duyệt 2 cấp minh bạch",
                desc: "Không bỏ qua bước Trưởng Bộ môn và Phòng Đào tạo; lưu đầy đủ lịch sử.",
              },
              {
                icon: FileSpreadsheet,
                title: "Lưu trữ tập trung Google Drive",
                desc: "Đồng bộ dữ liệu lâu dài trên Google Sheets & Google Drive an toàn.",
              },
              {
                icon: CheckCircle2,
                title: "Kết xuất chuẩn 3 biểu mẫu",
                desc: "Mẫu 01-HD, Mẫu C02-HD và Bảng chiết tính KTTX (Word & PDF).",
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <Icon className="h-4 w-4 text-sky-300" />
                  <p className="mt-2 text-xs font-semibold text-white">
                    {feat.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-sky-100/75">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-10 text-xs text-sky-200/70">
          © 2026 Trường Đại học Y Dược Cần Thơ – CTUMP KTTX Payment Management
          System
        </p>
      </div>

      {/* Cột phải: Đăng nhập & Truy cập xem giao diện mẫu */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center lg:text-left">
            <h2 className="text-2xl font-bold text-slate-900">
              Đăng nhập hệ thống
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Sử dụng tài khoản email công vụ do Trường Đại học Y Dược Cần Thơ
              cấp để truy cập.
            </p>
          </div>

          <Card>
            <CardContent className="space-y-5 p-6">
              <div className="rounded-lg border border-ctump-100 bg-ctump-50 p-3.5 text-xs text-ctump-900">
                <p className="font-semibold">Quy định tài khoản hợp lệ:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-ctump-800">
                  <li>
                    Bắt buộc sử dụng email tên miền{" "}
                    <strong className="font-mono">@ctump.edu.vn</strong>.
                  </li>
                  <li>
                    Tài khoản đã được Quản trị viên kích hoạt trong danh mục
                    giảng viên.
                  </li>
                  <li>
                    Không sử dụng mật khẩu riêng hay email tự nhập để xác thực.
                  </li>
                </ul>
              </div>

              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={() => setOauthNotice(true)}
                className="w-full justify-center gap-3 border-slate-300 py-5 font-semibold text-slate-800 shadow-2xs hover:bg-slate-50"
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
                <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-semibold">
                      Google OAuth 2.0 chưa được kích hoạt ở Giai đoạn 1
                    </p>
                    <p className="mt-1">
                      Chức năng xác thực ID Token và kiểm tra tên miền{" "}
                      <code>@ctump.edu.vn</code> sẽ được kết nối chính thức ở{" "}
                      <strong>Giai đoạn 2</strong> sau khi Quản trị viên cung
                      cấp <code>GOOGLE_CLIENT_ID</code> &{" "}
                      <code>GOOGLE_CLIENT_SECRET</code>. Hiện tại bạn có thể
                      chọn cổng bên dưới để trải nghiệm giao diện mẫu.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2.5 text-slate-400">
                    Xem trước giao diện Giai đoạn 1
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Link href="/dashboard">
                  <Button variant="primary" className="w-full justify-between">
                    <span>Cổng Giảng viên</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/approvals/head">
                  <Button variant="secondary" className="w-full justify-between">
                    <span>Trưởng Bộ môn</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/approvals/training">
                  <Button variant="outline" className="w-full justify-between">
                    <span>Phòng Đào tạo</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/admin">
                  <Button variant="outline" className="w-full justify-between">
                    <span>Quản trị viên</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-slate-500">
            Hỗ trợ kỹ thuật: Phòng Đào tạo & Tổ CNTT – Trường Đại học Y Dược Cần
            Thơ
          </p>
        </div>
      </div>
    </div>
  );
}
