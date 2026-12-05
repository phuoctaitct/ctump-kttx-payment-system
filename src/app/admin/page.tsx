"use client";

import * as React from "react";
import {
  Users,
  SlidersHorizontal,
  FolderTree,
  History,
  Upload,
  DatabaseBackup,
  FileWarning,
  CheckCircle2,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  PREVIEW_AUDIT_LOGS,
  PREVIEW_DEPARTMENTS,
  PREVIEW_LECTURERS,
  PREVIEW_PAYMENT_RATES,
  PREVIEW_SUBJECTS,
} from "@/lib/preview-data";
import { formatDateTimeVn, formatDateVn, formatVnd } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/workflow";

type AdminTab = "lecturers" | "rates" | "templates" | "audit";

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = React.useState<AdminTab>("lecturers");

  return (
    <AppShell
      activePortal="ADMIN"
      pageTitle="Quản trị hệ thống CTUMP – KTTX"
      pageSubtitle="Quản lý danh mục giảng viên, phân quyền, định mức chi trả, biểu mẫu Word gốc và nhật ký hệ thống"
      headerActions={
        <Button variant="secondary" disabled title="Kích hoạt ở Giai đoạn 3 khi kết nối Google Drive API">
          <DatabaseBackup className="h-4 w-4" />
          Sao lưu lên Google Drive
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Thanh chuyển tab quản trị */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: "lecturers" as const, label: "Giảng viên & Phân quyền", icon: Users },
            { id: "rates" as const, label: "Định mức & Danh mục", icon: SlidersHorizontal },
            { id: "templates" as const, label: "3 Biểu mẫu & Google Drive", icon: FolderTree },
            { id: "audit" as const, label: "Nhật ký hệ thống (Audit Logs)", icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-ctump-800 text-white shadow-xs"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Giảng viên & Phân quyền */}
        {activeTab === "lecturers" ? (
          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Danh sách Giảng viên & Phân quyền (Sheet LECTURERS)</CardTitle>
                <CardDescription>
                  Kiểm soát tính duy nhất của Email (@ctump.edu.vn) và Google Sub; gán quyền Trưởng Bộ môn & Phòng Đào tạo.
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled>
                  <Upload className="h-4 w-4" />
                  Nhập từ Excel
                </Button>
                <Button size="sm" disabled>
                  Thêm giảng viên
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="admin-table w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className="px-4 py-3">Mã GV</th>
                      <th className="px-4 py-3">Họ và tên / Email</th>
                      <th className="px-4 py-3">Bộ môn / Khoa</th>
                      <th className="px-4 py-3">Ngân hàng</th>
                      <th className="px-4 py-3">Vai trò</th>
                      <th className="px-4 py-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PREVIEW_LECTURERS.map((lec) => (
                      <tr key={lec.lecturer_id}>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                          {lec.employee_code}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{lec.full_name}</p>
                          <p className="text-xs text-slate-500">{lec.email}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {lec.department_name}
                          <p className="text-xs text-slate-500">{lec.faculty_name}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <p className="font-mono font-semibold text-slate-800">
                            {lec.bank_account_number}
                          </p>
                          <p>{lec.bank_name}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {lec.roles.map((r) => (
                              <span
                                key={r}
                                className="rounded bg-ctump-50 px-2 py-0.5 text-[11px] font-medium text-ctump-800 border border-ctump-100"
                              >
                                {ROLE_LABELS[r]}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Kích hoạt
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* TAB 2: Định mức & Danh mục */}
        {activeTab === "rates" ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cấu hình định mức chi trả (Sheet PAYMENT_RATES)</CardTitle>
                <CardDescription>
                  Định mức được quản trị viên cấu hình theo quyết định phê duyệt và thời gian hiệu lực — không cố định cứng 10.000 đồng/bài.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="admin-table w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th className="px-4 py-3">Mã định mức</th>
                        <th className="px-4 py-3">Loại công việc</th>
                        <th className="px-4 py-3 text-right">Định mức</th>
                        <th className="px-4 py-3">Hiệu lực</th>
                        <th className="px-4 py-3">Căn cứ phê duyệt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {PREVIEW_PAYMENT_RATES.map((rate) => (
                        <tr key={rate.rate_id}>
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-ctump-800">
                            {rate.rate_id}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900">
                            {rate.work_type}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-ctump-800">
                            {formatVnd(rate.payment_rate)}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            {formatDateVn(rate.effective_from)} → {formatDateVn(rate.effective_to)}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700">
                            {rate.approval_reference}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Danh mục Bộ môn ({PREVIEW_DEPARTMENTS.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 text-sm">
                  {PREVIEW_DEPARTMENTS.map((dept) => (
                    <div
                      key={dept.department_id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{dept.department_name}</p>
                        <p className="text-xs text-slate-500">{dept.faculty_name}</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-medium text-slate-800">{dept.head_name}</p>
                        <p className="text-slate-500">{dept.head_email}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Danh mục Môn học ({PREVIEW_SUBJECTS.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 text-sm">
                  {PREVIEW_SUBJECTS.map((subj) => (
                    <div
                      key={subj.subject_id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{subj.subject_name}</p>
                        <p className="font-mono text-xs text-slate-500">{subj.subject_code}</p>
                      </div>
                      <span className="rounded bg-white px-2 py-0.5 text-xs text-slate-600 border border-slate-200">
                        {subj.department_id}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : null}

        {/* TAB 3: Biểu mẫu & Cấu trúc Drive */}
        {activeTab === "templates" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>3 Biểu mẫu Word gốc (02_TEMPLATES/)</CardTitle>
                <CardDescription>
                  Không tự ý thay đổi bố cục hành chính gốc khi chưa có sự cho phép của Quản trị viên.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  {
                    file: "TEMPLATE_01_HD.docx",
                    name: "Mẫu 01-HD – Giấy đề nghị chi tiền",
                  },
                  {
                    file: "TEMPLATE_C02_HD.docx",
                    name: "Mẫu C02-HD – Bảng kê chứng từ thanh toán",
                  },
                  {
                    file: "TEMPLATE_CALCULATION_KTTX.docx",
                    name: "Bảng chiết tính tiền chấm kiểm tra thường xuyên",
                  },
                ].map((tpl) => (
                  <div
                    key={tpl.file}
                    className="flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <FileWarning className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{tpl.name}</p>
                        <p className="font-mono text-xs text-slate-600">{tpl.file}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                      Chờ nạp file DOC gốc
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cấu trúc thư mục Google Drive</CardTitle>
                <CardDescription>
                  Trạng thái kết nối: Chưa kết nối (sẽ kích hoạt và kiểm thử thật ở Giai đoạn 3).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
{`CTUMP_KTTX_SYSTEM/
├── 00_SYSTEM_CONFIG/
├── 01_MASTER_DATA/
├── 02_TEMPLATES/
│   ├── TEMPLATE_01_HD.docx
│   ├── TEMPLATE_C02_HD.docx
│   └── TEMPLATE_CALCULATION_KTTX.docx
├── 03_SUBMITTED_RECORDS/
├── 04_APPROVED_RECORDS/
├── 05_GENERATED_DOCUMENTS/
│   ├── DOCX/
│   └── PDF/
├── 06_AUDIT_LOGS/
└── 07_BACKUP/`}
                </pre>
              </CardContent>
            </Card>
          </div>
        ) : null}

        {/* TAB 4: Nhật ký hệ thống */}
        {activeTab === "audit" ? (
          <Card>
            <CardHeader>
              <CardTitle>Nhật ký thao tác & Kiểm soát phiên bản (Sheet AUDIT_LOGS)</CardTitle>
              <CardDescription>
                Ghi nhận toàn bộ thao tác gửi, duyệt, trả hồ sơ, chỉnh sửa và khóa chống gửi trùng (Idempotency Key).
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="admin-table w-full text-left text-xs">
                  <thead>
                    <tr>
                      <th className="px-4 py-3">Thời gian</th>
                      <th className="px-4 py-3">Mã hồ sơ</th>
                      <th className="px-4 py-3">Người thực hiện</th>
                      <th className="px-4 py-3">Hành động</th>
                      <th className="px-4 py-3">Thay đổi (Cũ → Mới)</th>
                      <th className="px-4 py-3">Idempotency Key</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PREVIEW_AUDIT_LOGS.map((log) => (
                      <tr key={log.log_id}>
                        <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                          {formatDateTimeVn(log.timestamp)}
                        </td>
                        <td className="px-4 py-3 font-mono font-semibold text-ctump-800">
                          {log.request_id}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900">{log.actor_email}</p>
                          <p className="text-[11px] text-slate-500">
                            {ROLE_LABELS[log.actor_role]} • IP {log.ip_address}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-medium text-slate-800">
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <span className="text-slate-400">{log.old_value}</span>
                          {" → "}
                          <span className="font-medium text-slate-900">{log.new_value}</span>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                          {log.request_idempotency_key}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </AppShell>
  );
}
