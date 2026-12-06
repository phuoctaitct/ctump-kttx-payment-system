"use client";

import * as React from "react";
import {
  FileSpreadsheet,
  Building2,
  CalendarRange,
  Download,
  Send,
  Users,
  CheckCircle2,
  ClipboardList,
  FileCheck,
  Award,
  Stethoscope,
  RotateCcw,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import {
  ExcelImportPanel,
  triggerWorkbookDownload,
} from "@/components/kttx/excel-import-panel";
import {
  exportCheckedCalculationWorkbook,
  type ImportedCalculationRow,
} from "@/lib/excel-chiet-tinh";
import { PREVIEW_DEPARTMENTS, PREVIEW_PAYMENT_RATES } from "@/lib/preview-data";
import { formatDateVn, formatVnd, numberToVietnameseWords } from "@/lib/utils";
import { SEMESTER_LABELS } from "@/lib/workflow";
import type { RateCategoryCode } from "@/types/kttx";

const CATEGORY_ICONS: Record<
  RateCategoryCode,
  React.ComponentType<{ className?: string }>
> = {
  KTTX: ClipboardList,
  TH_DIEU_KIEN: FileCheck,
  TH_COT_DIEM_RIENG: Award,
  OSCE: Stethoscope,
};

export default function DepartmentImportPage() {
  const [departmentId, setDepartmentId] = React.useState(
    PREVIEW_DEPARTMENTS[0].department_id
  );
  const [academicYear, setAcademicYear] = React.useState("2026-2027");
  const [semester, setSemester] = React.useState<"HK1" | "HK2" | "HK3">("HK1");
  const [dateFrom, setDateFrom] = React.useState("2026-11-10");
  const [dateTo, setDateTo] = React.useState("2026-11-25");
  const [rateCategory, setRateCategory] =
    React.useState<RateCategoryCode>("KTTX");
  const [customRate, setCustomRate] = React.useState<number>(5000);
  const [rows, setRows] = React.useState<ImportedCalculationRow[]>([]);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [submittedNotice, setSubmittedNotice] = React.useState<string | null>(
    null
  );

  const selectedDept =
    PREVIEW_DEPARTMENTS.find((d) => d.department_id === departmentId) ??
    PREVIEW_DEPARTMENTS[0];
  const selectedRateObj =
    PREVIEW_PAYMENT_RATES.find((r) => r.category_code === rateCategory) ??
    PREVIEW_PAYMENT_RATES[0];

  const handleCategoryPick = (cat: RateCategoryCode) => {
    setRateCategory(cat);
    const rateObj = PREVIEW_PAYMENT_RATES.find((r) => r.category_code === cat);
    if (rateObj) {
      setCustomRate(rateObj.payment_rate);
    }
  };

  const lecturerSummary = React.useMemo(() => {
    const map = new Map<
      string,
      { name: string; classCount: number; totalStudents: number; totalAmount: number }
    >();
    for (const row of rows) {
      const key = row.lecturer_name.trim() || "(Chưa ghi tên cán bộ chấm)";
      const existing = map.get(key) ?? {
        name: key,
        classCount: 0,
        totalStudents: 0,
        totalAmount: 0,
      };
      existing.classCount += 1;
      existing.totalStudents += row.number_of_papers;
      existing.totalAmount += row.amount;
      map.set(key, existing);
    }
    return Array.from(map.values());
  }, [rows]);

  const validRows = rows.filter((r) => r.errors.length === 0);
  const totalStudents = validRows.reduce((s, r) => s + r.number_of_papers, 0);
  const totalAmount = validRows.reduce((s, r) => s + r.amount, 0);

  const handleExportCheckedExcel = () => {
    if (validRows.length === 0) return;
    const buffer = exportCheckedCalculationWorkbook(validRows, {
      departmentName: `${selectedDept.department_name} – ${selectedDept.faculty_name}`,
      academicYear,
      semesterLabel: SEMESTER_LABELS[semester] ?? semester,
      dateFrom: formatDateVn(dateFrom),
      dateTo: formatDateVn(dateTo),
      sheetTitle: selectedRateObj.sheet_title,
    });
    triggerWorkbookDownload(
      buffer,
      `CHIET_TINH_${selectedDept.department_id}_${rateCategory}_${academicYear}.xlsx`
    );
  };

  const handleConfirmSubmit = () => {
    setConfirmOpen(false);
    setSubmittedNotice(
      `[Giai đoạn 1 Preview] Đã kiểm tra hợp lệ ${validRows.length} dòng chiết tính của ${selectedDept.department_name} (${totalStudents} SV – Tổng kinh phí: ${formatVnd(totalAmount)}). Ở Giai đoạn 3–5, hệ thống sẽ tự động tạo hồ sơ chiết tính Bộ môn trên Google Sheets và chuyển quy trình phê duyệt 2 cấp.`
    );
  };

  return (
    <AppShell
      activePortal="HEAD_DEPARTMENT"
      pageTitle="Nhập chiết tính Bộ môn (Import Excel / CSV)"
      pageSubtitle="Cho phép Bộ môn tải lên bảng chiết tính chấm KTTX và TH hàng loạt, tự kiểm tra công thức, hệ số Lớp Ấn Độ ×2 và tổng hợp theo cán bộ"
      headerActions={
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            disabled={validRows.length === 0}
            onClick={handleExportCheckedExcel}
          >
            <Download className="h-4 w-4" />
            Xuất Excel đã kiểm tra
          </Button>
          <Button
            variant="primary"
            disabled={validRows.length === 0 || rows.some((r) => r.errors.length > 0)}
            onClick={() => setConfirmOpen(true)}
          >
            <Send className="h-4 w-4" />
            Tạo hồ sơ chiết tính Bộ môn
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {submittedNotice ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">Kiểm tra nhập chiết tính Bộ môn thành công</p>
              <p className="mt-0.5 text-emerald-800">{submittedNotice}</p>
            </div>
          </div>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ctump-50 text-ctump-700">
                <Building2 className="h-4 w-4" />
              </span>
              Bước 1 – Thông tin đợt chiết tính của Bộ môn
            </CardTitle>
            <CardDescription>
              Thiết lập đơn vị, năm học, học kỳ (HK I / HK II / HK III), thời gian tổ chức và loại định mức mặc định trước khi nạp tệp.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {PREVIEW_PAYMENT_RATES.map((rate) => {
                const Icon = CATEGORY_ICONS[rate.category_code];
                const active = rateCategory === rate.category_code;
                return (
                  <button
                    key={rate.rate_id}
                    type="button"
                    onClick={() => handleCategoryPick(rate.category_code)}
                    className={`flex items-center justify-between rounded-xl border p-3 text-left transition-all cursor-pointer ${
                      active
                        ? "border-ctump-700 bg-ctump-50 ring-2 ring-ctump-600/20"
                        : "border-slate-200 bg-white hover:border-ctump-300 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? "bg-ctump-800 text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {rate.short_label}
                        </p>
                        <p className="font-mono text-xs font-semibold text-ctump-700">
                          {formatVnd(rate.payment_rate, false)}đ
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
              <div className="lg:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Bộ môn / Đơn vị
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none"
                >
                  {PREVIEW_DEPARTMENTS.map((dept) => (
                    <option key={dept.department_id} value={dept.department_id}>
                      {dept.department_name} – {dept.faculty_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Năm học
                </label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="2026-2027">2026-2027</option>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2027-2028">2027-2028</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Học kỳ
                </label>
                <select
                  value={semester}
                  onChange={(e) =>
                    setSemester(e.target.value as "HK1" | "HK2" | "HK3")
                  }
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium"
                >
                  <option value="HK1">Học kỳ I</option>
                  <option value="HK2">Học kỳ II</option>
                  <option value="HK3">HK III</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Định mức mặc định (nhập số nếu thay đổi)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={customRate}
                    onChange={(e) => setCustomRate(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-xl border border-ctump-300 bg-ctump-50/40 px-3 text-right font-mono text-sm font-bold text-ctump-900 focus:border-ctump-700 focus:bg-white focus:outline-none"
                  />
                  {customRate !== selectedRateObj.payment_rate ? (
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={() => setCustomRate(selectedRateObj.payment_rate)}
                      title="Đặt lại định mức chuẩn"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  ) : null}
                </div>
              </div>

              <div className="lg:col-span-3">
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <CalendarRange className="h-3.5 w-3.5 text-ctump-700" />
                  Thời gian tổ chức từ ngày
                </label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <CalendarRange className="h-3.5 w-3.5 text-ctump-700" />
                  Đến ngày
                </label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ctump-800 text-white">
                <FileSpreadsheet className="h-4 w-4" />
              </span>
              Bước 2 – Tải lên &amp; Kiểm tra bảng chiết tính từ Excel / CSV
            </CardTitle>
            <CardDescription>
              Tải file Excel mẫu chuẩn CTUMP hoặc nạp trực tiếp file chiết tính hiện có của Bộ môn để kiểm tra, chỉnh sửa và tổng hợp kinh phí.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ExcelImportPanel
              defaultCategory={rateCategory}
              defaultRate={customRate}
              rows={rows}
              onRowsChange={setRows}
              showLecturerColumn
            />
          </CardContent>
        </Card>

        {rows.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-ctump-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Users className="h-4 w-4" />
                </span>
                Bước 3 – Tổng hợp theo Cán bộ ký nhận (Mẫu C18-HD)
              </CardTitle>
              <CardDescription>
                Tự động gom nhóm kinh phí theo từng giảng viên từ bảng chiết tính vừa import để lập Mẫu số C18-HD và Danh sách cán bộ ký nhận.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="admin-table w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className="w-12 px-4 py-3 text-center">STT</th>
                      <th className="px-4 py-3">Họ và tên cán bộ / Giảng viên</th>
                      <th className="px-4 py-3">Đơn vị</th>
                      <th className="px-4 py-3 text-right">Số lớp chấm</th>
                      <th className="px-4 py-3 text-right">Tổng SL SV</th>
                      <th className="px-4 py-3 text-right">Tổng số tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lecturerSummary.map((item, idx) => (
                      <tr key={item.name}>
                        <td className="px-4 py-3 text-center text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {item.name}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {selectedDept.department_name} – {selectedDept.faculty_name}
                        </td>
                        <td className="px-4 py-3 text-right font-medium">
                          {item.classCount} lớp
                        </td>
                        <td className="px-4 py-3 text-right font-semibold">
                          {item.totalStudents} SV
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-ctump-900">
                          {formatVnd(item.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-ctump-50/70">
                    <tr>
                      <td colSpan={4} className="px-4 py-3 font-bold text-ctump-900">
                        TỔNG CỘNG BỘ MÔN ({lecturerSummary.length} cán bộ)
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-ctump-900">
                        {totalStudents} SV
                      </td>
                      <td className="px-4 py-3 text-right text-base font-extrabold text-ctump-800">
                        {formatVnd(totalAmount)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        colSpan={6}
                        className="border-t border-ctump-100 px-4 py-2 text-xs text-slate-700"
                      >
                        <strong>Bằng chữ:</strong>{" "}
                        <span className="italic font-medium">
                          {numberToVietnameseWords(totalAmount)}
                        </span>
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Xác nhận nhập bảng chiết tính của Bộ môn?"
        description={`${selectedDept.department_name} • ${SEMESTER_LABELS[semester]} – Năm học ${academicYear}`}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Kiểm tra lại
            </Button>
            <Button variant="primary" onClick={handleConfirmSubmit}>
              <Send className="h-4 w-4" />
              Xác nhận tạo hồ sơ Bộ môn
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-700">
          <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p>
              <strong>Đơn vị:</strong> {selectedDept.department_name} – {selectedDept.faculty_name}
            </p>
            <p>
              <strong>Loại hình:</strong> {selectedRateObj.work_type}
            </p>
            <p>
              <strong>Thời gian tổ chức:</strong> {formatDateVn(dateFrom)} → {formatDateVn(dateTo)}
            </p>
            <p>
              <strong>Quy mô:</strong> {validRows.length} dòng lớp • {lecturerSummary.length} giảng viên • {totalStudents} sinh viên
            </p>
            <p>
              <strong>Tổng kinh phí:</strong>{" "}
              <span className="font-bold text-ctump-800">{formatVnd(totalAmount)}</span>
            </p>
            <p>
              <strong>Bằng chữ:</strong>{" "}
              <span className="italic">{numberToVietnameseWords(totalAmount)}</span>
            </p>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
                  }
