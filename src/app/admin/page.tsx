"use client";

import * as React from "react";
import {
  Users,
  SlidersHorizontal,
  FolderTree,
  History,
  Upload,
  DatabaseBackup,
  FileSpreadsheet,
  CheckCircle2,
  Globe2,
  Save,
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
  const [activeTab, setActiveTab] = React.useState<AdminTab>("rates");
  const [rates, setRates] = React.useState(() => PREVIEW_PAYMENT_RATES);
  const [savedNotice, setSavedNotice] = React.useState<string | null>(null);

  const handleRateInputChange = (rateId: string, nextValue: number) => {
    setRates((prev) =>
      prev.map((r) =>
        r.rate_id === rateId
          ? { ...r, payment_rate: Number.isFinite(nextValue) && nextValue >= 0 ? nextValue : 0 }
          : r
      )
    );
  };

  return (
    <AppShell
      activePortal="ADMIN"
      pageTitle="Quản trị hệ thống Thanh toán Chấm KTTX và TH"
      pageSubtitle="Quản lý danh mục giảng viên, cấu hình 4 định mức chuẩn, biểu mẫu CTUMP và nhật ký kiểm soát"
      headerActions={
        <Button variant="secondary" disabled title="Kích hoạt ở Giai đoạn 3 khi kết nối Google Drive API">
          <DatabaseBackup className="h-4 w-4" />
          Sao lưu lên Google Drive
        </Button>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: "rates" as const, label: "Định mức & Danh mục", icon: SlidersHorizontal },
            { id: "lecturers" as const, label: "Giảng viên & Phân quyền", icon: Users },
            { id: "templates" as const, label: "Bộ Biểu mẫu & Google Drive", icon: FolderTree },
            { id: "audit" as const, label: "Nhật ký hệ thống (Audit Logs)", icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-ctump-800 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB: Định mức & Danh mục */}
        {activeTab === "rates" ? (
          <div className="space-y-6">
            {savedNotice ? (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {savedNotice}
              </div>
            ) : null}

            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>Bảng cấu hình 4 định mức chuẩn (Sheet PAYMENT_RATES)</CardTitle>
                  <CardDescription>
                    Quản trị viên có thể nhập số trực tiếp để thay đổi định mức khi có quyết định mới. Lớp Ấn Độ tự động nhân hệ số 2.
                  </CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() =>
                    setSavedNotice(
                      "[Giai đoạn 1 Preview] Đã cập nhật thử bảng định mức trong phiên xem trước. Ở Giai đoạn 3, nút này sẽ lưu vào Sheet PAYMENT_RATES kèm lịch sử AUDIT_LOGS."
                    )
                  }
                >
                  <Save className="h-4 w-4" />
                  Lưu cấu hình định mức
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="admin-table w-full text-left text-sm">
                    <thead>
                      <tr>
                        <th className="px-4 py-3">Mã định mức</th>
                        <th className="px-4 py-3">Loại hình chấm</th>
                        <th className="px-4 py-3 text-right">Định mức chuẩn (Hệ số 1)</th>
                        <th className="px-4 py-3 text-right">Lớp Ấn Độ (Hệ số ×2)</th>
                        <th className="px-4 py-3">Hiệu lực</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rates.map((rate) => (
                        <tr key={rate.rate_id}>
                          <td className="px-4 py-3 font-mono text-xs font-bold text-ctump-800">
                            {rate.rate_id}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-slate-900">{rate.short_label}</p>
                            <p className="text-xs text-slate-500">{rate.work_type}</p>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="number"
                                min={1000}
                                step={1000}
                                value={rate.payment_rate}
                                onChange={(e) =>
                                  handleRateInputChange(rate.rate_id, Number(e.target.value))
                                }
                                className="h-9 w-32 rounded-lg border border-ctump-300 bg-white px-2.5 text-right font-mono text-sm font-bold text-ctump-900 focus:border-ctump-700 focus:outline-none"
                              />
                              <span className="text-xs text-slate-500">đ</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-mono text-xs font-bold text-amber-900 ring-1 ring-amber-200">
                              <Globe2 className="h-3.5 w-3.5" />
                              {formatVnd(rate.payment_rate * 2)}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">
                            {formatDateVn(rate.effective_from)} → {formatDateVn(rate.effective_to)}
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
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{dept.department_name}</p>
                        <p className="text-xs text-slate-500">{dept.faculty_name}</p>
                      </div>
                      <div className="text-right text-xs">
                        <p className="font-semibold text-slate-800">{dept.head_name}</p>
                        <p className="text-slate-500">{dept.head_email}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Danh mục Học phần ({PREVIEW_SUBJECTS.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 text-sm">
                  {PREVIEW_SUBJECTS.map((subj) => (
                    <div
                      key={subj.subject_id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{subj.subject_name}</p>
                        <p className="font-mono text-xs text-slate-500">{subj.subject_code}</p>
                      </div>
                      <span className="rounded-lg border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {subj.department_id}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : null}

        {/* TAB: Giảng viên & Phân quyền */}
        {activeTab === "lecturers" ? (
          <Card>
            <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Danh sách Giảng viên &amp; Phân quyền (Sheet LECTURERS)</CardTitle>
                <CardDescription>
                  Kiểm soát tính duy nhất của Email (@ctump.edu.vn) và Google Sub; gán quyền Trưởng Bộ môn &amp; Phòng Đào tạo.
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
                        <td className="px-4 py-3 font-mono text-xs font-bold text-slate-700">
                          {lec.employee_code}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{lec.full_name}</p>
                          <p className="text-xs text-slate-500">{lec.email}</p>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {lec.department_name}
                          <p className="text-xs text-slate-500">{lec.faculty_name}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          <p className="font-mono font-bold text-slate-800">
                            {lec.bank_account_number}
                          </p>
                          <p>{lec.bank_name}</p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {lec.roles.map((r) => (
                              <span
                                key={r}
                                className="rounded-md border border-ctump-100 bg-ctump-50 px-2 py-0.5 text-[11px] font-semibold text-ctump-800"
                              >
                                {ROLE_LABELS[r]}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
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

        {/* TAB: Biểu mẫu & Cấu trúc Drive */}
        {activeTab === "templates" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Bộ biểu mẫu CTUMP đã đối chiếu từ file Excel</CardTitle>
                <CardDescription>
                  Cấu trúc cột và chữ ký được giữ nguyên chuẩn hành chính của Trường Đại học Y Dược Cần Thơ.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  {
                    file: "GIAY_DE_NGHI_CHI_TIEN",
                    name: "Giấy đề nghị chi tiền (kèm Phần duyệt chi của Trường)",
                  },
                  {
                    file: "BANG_KE_CHUNG_TU_CHI_TIEN",
                    name: "Bảng kê chứng từ chi tiền",
                  },
                  {
                    file: "MAU_C18_HD_TONG_HOP",
                    name: "Mẫu số C18-HD – Bảng tổng hợp thanh toán chấm KTTX, chấm thi Thực hành",
                  },
                  {
                    file: "BANG_CHIET_TINH_4_LOAI",
                    name: "4 Bảng chiết tính (KTTX 5k / TH ĐK 20k / TH riêng 25k / OSCE 43k) + Danh sách ký nhận",
                  },
                ].map((tpl) => (
                  <div
                    key={tpl.file}
                    className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{tpl.name}</p>
                        <p className="font-mono text-xs text-slate-600">{tpl.file}</p>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                      Đã đối chiếu Excel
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
                <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100">
{`CTUMP_KTTX_SYSTEM/
├── 00_SYSTEM_CONFIG/
├── 01_MASTER_DATA/
├── 02_TEMPLATES/
│   ├── GIAY_DE_NGHI_CHI_TIEN
│   ├── BANG_KE_CHUNG_TU_CHI_TIEN
│   ├── MAU_C18_HD_TONG_HOP
│   └── BANG_CHIET_TINH (KTTX / TH_DK / TH_RIENG / OSCE)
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

        {/* TAB: Nhật ký hệ thống */}
        {activeTab === "audit" ? (
          <Card>
            <CardHeader>
              <CardTitle>Nhật ký thao tác &amp; Kiểm soát phiên bản (Sheet AUDIT_LOGS)</CardTitle>
              <CardDescription>
                Ghi nhận toàn bộ thao tác gửi, duyệt, trả hồ sơ, chỉnh sửa định mức và khóa chống gửi trùng.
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
                        <td className="px-4 py-3 font-mono font-bold text-ctump-800">
                          {log.request_id}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">{log.actor_email}</p>
                          <p className="text-[11px] text-slate-500">
                            {ROLE_LABELS[log.actor_role]} • IP {log.ip_address}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-800">
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <span className="text-slate-400">{log.old_value}</span>
                          {" → "}
                          <span className="font-semibold text-slate-900">{log.new_value}</span>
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
