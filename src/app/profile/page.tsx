"use client";

import * as React from "react";
import { UserCircle2, Landmark, ShieldCheck, Info } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PREVIEW_LECTURERS } from "@/lib/preview-data";
import { formatDateVn } from "@/lib/utils";

export default function ProfilePage() {
  const lecturer = PREVIEW_LECTURERS[0];

  return (
    <AppShell
      activePortal="LECTURER"
      pageTitle="Thông tin cá nhân"
      pageSubtitle="Hồ sơ giảng viên được quản lý tập trung trên Google Sheets (Sheet LECTURERS)"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ctump-50 text-ctump-700">
                <UserCircle2 className="h-5 w-5" />
              </span>
              Thông tin công tác
            </CardTitle>
            <CardDescription>
              Dữ liệu định danh liên kết tài khoản Google @ctump.edu.vn
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {[
              { label: "Họ và tên", value: lecturer.full_name },
              { label: "Mã giảng viên", value: lecturer.employee_code },
              { label: "Email CTUMP", value: lecturer.email },
              { label: "Bộ môn", value: lecturer.department_name },
              { label: "Khoa / Đơn vị", value: lecturer.faculty_name },
              {
                label: "Ngày cập nhật gần nhất",
                value: formatDateVn(lecturer.updated_at),
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0"
              >
                <span className="text-slate-500">{item.label}</span>
                <span className="font-semibold text-slate-900">{item.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ctump-800 text-white">
                <Landmark className="h-4 w-4" />
              </span>
              Thông tin tài khoản ngân hàng (Mẫu C18-HD)
            </CardTitle>
            <CardDescription>
              Tự động điền vào Bảng tổng hợp thanh toán chấm KTTX và Thực hành.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {[
              { label: "Tên chủ tài khoản", value: lecturer.bank_account_name },
              { label: "Số tài khoản", value: lecturer.bank_account_number },
              { label: "Ngân hàng / Chi nhánh", value: lecturer.bank_name },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0"
              >
                <span className="text-slate-500">{item.label}</span>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}

            <div className="flex items-start gap-2.5 rounded-xl border border-ctump-100 bg-ctump-50 p-3.5 text-xs text-ctump-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-ctump-700" />
              <p>
                Nếu cần thay đổi đơn vị công tác hoặc số tài khoản ngân hàng,
                vui lòng liên hệ Quản trị viên để cập nhật đồng bộ trong Sheet{" "}
                <code>LECTURERS</code>.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Tài khoản đã được xác minh trạng thái kích hoạt (is_active = TRUE).
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
