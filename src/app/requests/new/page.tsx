"use client";

import * as React from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Plus,
  Trash2,
  Save,
  Eye,
  Send,
  UserCheck,
  Briefcase,
  Table2,
  Landmark,
  Calculator,
  CheckCircle2,
  AlertCircle,
  Globe2,
  RotateCcw,
  ClipboardList,
  Stethoscope,
  Award,
  FileCheck,
  CalendarRange,
  Upload,
  Download,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import {
  ExcelImportPanel,
  triggerWorkbookDownload,
} from "@/components/kttx/excel-import-panel";
import {
  buildDepartmentTemplateWorkbook,
  type ImportedCalculationRow,
} from "@/lib/excel-chiet-tinh";
import {
  PREVIEW_CLASSES,
  PREVIEW_LECTURERS,
  PREVIEW_PAYMENT_RATES,
  PREVIEW_SUBJECTS,
} from "@/lib/preview-data";
import { createRequestSchema, type CreateRequestInput } from "@/lib/validations/request";
import { formatDateVn, formatVnd, numberToVietnameseWords } from "@/lib/utils";
import { PAYMENT_CATEGORY_LABELS, SEMESTER_LABELS } from "@/lib/workflow";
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

export default function NewKttxRequestPage() {
  const lecturer = PREVIEW_LECTURERS[0];
  const deptSubjects = PREVIEW_SUBJECTS.filter(
    (s) => s.department_id === lecturer.department_id
  );
  const defaultSubject = deptSubjects[0] ?? PREVIEW_SUBJECTS[0];
  const defaultRate = PREVIEW_PAYMENT_RATES[0];

  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [importOpen, setImportOpen] = React.useState(false);
  const [importStagingRows, setImportStagingRows] = React.useState<
    ImportedCalculationRow[]
  >([]);
  const [actionBanner, setActionBanner] = React.useState<{
    type: "draft" | "submit";
    message: string;
  } | null>(null);

  const form = useForm<CreateRequestInput>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      academic_year: "2026-2027",
      semester: "HK1",
      org_date_from: "2026-11-10",
      org_date_to: "2026-11-25",
      month: "11/2026",
      rate_category: defaultRate.category_code,
      custom_rate: defaultRate.payment_rate,
      work_type: defaultRate.work_type,
      subject_id: defaultSubject.subject_id,
      exam_attempt: "Lần 1",
      payment_type: "THANH_TOAN",
      advance_amount: 0,
      refund_amount: 0,
      notes: "",
      details: [
        {
          subject_code: defaultSubject.subject_code,
          subject_name: defaultSubject.subject_name,
          class_id: PREVIEW_CLASSES[0].class_id,
          class_code: PREVIEW_CLASSES[0].class_code,
          class_name: PREVIEW_CLASSES[0].class_name,
          work_description: "Chấm kiểm tra thường xuyên",
          number_of_papers: 60,
          payment_rate: defaultRate.payment_rate,
          is_indian_class: false,
          coefficient: 1,
          notes: "",
        },
        {
          subject_code: defaultSubject.subject_code,
          subject_name: defaultSubject.subject_name,
          class_id: PREVIEW_CLASSES[1].class_id,
          class_code: PREVIEW_CLASSES[1].class_code,
          class_name: PREVIEW_CLASSES[1].class_name,
          work_description: "Chấm kiểm tra thường xuyên (Lớp Ấn Độ)",
          number_of_papers: 40,
          payment_rate: defaultRate.payment_rate,
          is_indian_class: true,
          coefficient: 2,
          notes: "Lớp Ấn Độ tính hệ số 2",
        },
      ],
    },
  });

  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "details",
  });

  const watchedDetails = form.watch("details");
  const watchedRateCategory = form.watch("rate_category");
  const watchedCustomRate = form.watch("custom_rate");
  const watchedSubjectId = form.watch("subject_id");
  const watchedPaymentType = form.watch("payment_type");
  const watchedAcademicYear = form.watch("academic_year");
  const watchedSemester = form.watch("semester");
  const watchedOrgFrom = form.watch("org_date_from");
  const watchedOrgTo = form.watch("org_date_to");
  const watchedExamAttempt = form.watch("exam_attempt");

  const selectedRateObj = React.useMemo(
    () =>
      PREVIEW_PAYMENT_RATES.find((r) => r.category_code === watchedRateCategory) ??
      defaultRate,
    [watchedRateCategory, defaultRate]
  );

  const selectedSubject =
    PREVIEW_SUBJECTS.find((s) => s.subject_id === watchedSubjectId) ??
    defaultSubject;

  const availableClasses = React.useMemo(() => {
    const bySubj = PREVIEW_CLASSES.filter(
      (c) => c.subject_id === watchedSubjectId
    );
    return bySubj.length > 0 ? bySubj : PREVIEW_CLASSES;
  }, [watchedSubjectId]);

  const totalPapers = watchedDetails.reduce(
    (sum, row) => sum + (Number(row.number_of_papers) || 0),
    0
  );
  const totalAmount = watchedDetails.reduce(
    (sum, row) =>
      sum +
      (Number(row.number_of_papers) || 0) *
        (Number(row.payment_rate) || 0) *
        (Number(row.coefficient) || 1),
    0
  );
  const amountInWords = numberToVietnameseWords(totalAmount);

  const handleSelectRateCategory = (categoryCode: RateCategoryCode) => {
    const found = PREVIEW_PAYMENT_RATES.find(
      (r) => r.category_code === categoryCode
    );
    if (!found) return;
    form.setValue("rate_category", found.category_code);
    form.setValue("work_type", found.work_type);
    form.setValue("custom_rate", found.payment_rate);
    watchedDetails.forEach((_, index) => {
      form.setValue(`details.${index}.payment_rate`, found.payment_rate);
    });
  };

  const handleCustomRateChange = (val: number) => {
    const safeVal = Number.isFinite(val) && val >= 0 ? val : 0;
    form.setValue("custom_rate", safeVal);
    watchedDetails.forEach((_, index) => {
      form.setValue(`details.${index}.payment_rate`, safeVal);
    });
  };

  const handleResetStandardRate = () => {
    handleCustomRateChange(selectedRateObj.payment_rate);
  };

  const handleSubjectChange = (subjectId: string) => {
    form.setValue("subject_id", subjectId);
    const subj = PREVIEW_SUBJECTS.find((s) => s.subject_id === subjectId);
    if (subj) {
      watchedDetails.forEach((_, index) => {
        form.setValue(`details.${index}.subject_code`, subj.subject_code);
        form.setValue(`details.${index}.subject_name`, subj.subject_name);
      });
    }
  };

  const handleClassSelect = (index: number, classId: string) => {
    const cls = PREVIEW_CLASSES.find((c) => c.class_id === classId);
    if (cls) {
      form.setValue(`details.${index}.class_id`, cls.class_id);
      form.setValue(`details.${index}.class_code`, cls.class_code);
      form.setValue(`details.${index}.class_name`, cls.class_name);
      const isIndia = Boolean(cls.is_indian_class);
      form.setValue(`details.${index}.is_indian_class`, isIndia);
      form.setValue(`details.${index}.coefficient`, isIndia ? 2 : 1);
      form.setValue(
        `details.${index}.notes`,
        isIndia ? "Lớp Ấn Độ tính hệ số 2" : ""
      );
    }
  };

  const handleToggleIndianClass = (index: number) => {
    const current = Boolean(watchedDetails[index]?.is_indian_class);
    const next = !current;
    form.setValue(`details.${index}.is_indian_class`, next);
    form.setValue(`details.${index}.coefficient`, next ? 2 : 1);
    const currentNotes = watchedDetails[index]?.notes ?? "";
    if (next && !currentNotes) {
      form.setValue(`details.${index}.notes`, "Lớp Ấn Độ tính hệ số 2");
    } else if (!next && currentNotes === "Lớp Ấn Độ tính hệ số 2") {
      form.setValue(`details.${index}.notes`, "");
    }
  };

  const handleAddRow = () => {
    const fallbackClass = availableClasses[0] ?? PREVIEW_CLASSES[0];
    const isIndia = Boolean(fallbackClass.is_indian_class);
    append({
      subject_code: selectedSubject.subject_code,
      subject_name: selectedSubject.subject_name,
      class_id: fallbackClass.class_id,
      class_code: fallbackClass.class_code,
      class_name: fallbackClass.class_name,
      work_description: `${selectedRateObj.short_label} (${watchedExamAttempt})`,
      number_of_papers: 40,
      payment_rate: Number(watchedCustomRate) || selectedRateObj.payment_rate,
      is_indian_class: isIndia,
      coefficient: isIndia ? 2 : 1,
      notes: isIndia ? "Lớp Ấn Độ tính hệ số 2" : "",
    });
  };

  const handleApplyImportedRows = (
    imported: ImportedCalculationRow[],
    mode: "replace" | "append"
  ) => {
    const mapped = imported.map((item) => {
      const matchedClass = PREVIEW_CLASSES.find(
        (c) => c.class_code.toLowerCase() === item.class_code.toLowerCase()
      );
      return {
        subject_code: item.subject_code || selectedSubject.subject_code,
        subject_name: item.subject_name || selectedSubject.subject_name,
        class_id: matchedClass?.class_id ?? `IMPORTED_${item.class_code}`,
        class_code: item.class_code,
        class_name: matchedClass?.class_name ?? `${item.class_code} (Import Excel)`,
        work_description: `${selectedRateObj.short_label} (${watchedExamAttempt})`,
        number_of_papers: item.number_of_papers,
        payment_rate: item.payment_rate,
        is_indian_class: item.is_indian_class,
        coefficient: item.coefficient,
        notes: item.notes,
      };
    });

    if (mode === "replace") {
      replace(mapped);
    } else {
      mapped.forEach((m) => append(m));
    }

    setImportOpen(false);
    setImportStagingRows([]);
    setActionBanner({
      type: "draft",
      message: `Đã nhập thành công ${mapped.length} dòng chiết tính từ file Excel/CSV vào Phần C (${mode === "replace" ? "thay thế bảng cũ" : "nối thêm vào bảng hiện tại"}).`,
    });
  };

  const handleDownloadQuickTemplate = () => {
    const buffer = buildDepartmentTemplateWorkbook(
      watchedRateCategory,
      Number(watchedCustomRate) || selectedRateObj.payment_rate
    );
    triggerWorkbookDownload(
      buffer,
      `MAU_CHIET_TINH_${watchedRateCategory}.xlsx`
    );
  };

  const handleSaveDraft = async () => {
    const valid = await form.trigger();
    if (!valid) return;
    setActionBanner({
      type: "draft",
      message:
        "Dữ liệu hợp lệ theo Zod validation. Ở Giai đoạn 3, thao tác này sẽ lưu bản nháp trực tiếp vào Google Sheets (Sheet REQUESTS & REQUEST_DETAILS).",
    });
  };

  const handleRequestSubmitModal = async () => {
    const valid = await form.trigger();
    if (!valid) return;
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = () => {
    setConfirmOpen(false);
    setActionBanner({
      type: "submit",
      message:
        "Hồ sơ đã kiểm tra hợp lệ đầy đủ 5 phần (bao gồm định mức & hệ số Lớp Ấn Độ ×2). Ở Giai đoạn 3–5, hệ thống sẽ gửi tới Trưởng Bộ môn và ghi nhật ký AUDIT_LOGS.",
    });
  };

  const isRateCustomized =
    Number(watchedCustomRate) !== selectedRateObj.payment_rate;

  return (
    <AppShell
      activePortal="LECTURER"
      pageTitle="Tạo hồ sơ Thanh toán Chấm KTTX và TH"
      pageSubtitle="Chọn loại hình chấm (KTTX / TH điều kiện / TH cột điểm riêng / OSCE), nhập số lượng SV và bật hệ số ×2 nếu là Lớp Ấn Độ"
    >
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        {actionBanner ? (
          <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 shadow-2xs">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="flex-1">
              <p className="font-bold">
                {actionBanner.type === "draft"
                  ? "Kiểm tra lưu nháp thành công (Giai đoạn 1 Preview)"
                  : "Xác nhận gửi hồ sơ thành công (Giai đoạn 1 Preview)"}
              </p>
              <p className="mt-0.5 text-emerald-800">{actionBanner.message}</p>
            </div>
          </div>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ctump-50 text-ctump-700">
                <UserCheck className="h-4 w-4" />
              </span>
              Phần A – Thông tin giảng viên
            </CardTitle>
            <CardDescription>
              Tự động điền từ cơ sở dữ liệu giảng viên (Sheet LECTURERS).
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Họ và tên giảng viên", value: lecturer.full_name },
              { label: "Email CTUMP", value: lecturer.email },
              { label: "Mã giảng viên", value: lecturer.employee_code },
              { label: "Bộ môn", value: lecturer.department_name },
              { label: "Khoa / Đơn vị", value: lecturer.faculty_name },
              { label: "Trạng thái tài khoản", value: "Đang hoạt động" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5"
              >
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="mt-0.5 font-semibold text-slate-900">{item.value}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ctump-50 text-ctump-700">
                <Briefcase className="h-4 w-4" />
              </span>
              Phần B – Loại hình chấm, Định mức &amp; Thời gian tổ chức
            </CardTitle>
            <CardDescription>
              Chọn 1 trong 4 mức định mức cố định theo quy định CTUMP (có thể nhập số điều chỉnh nếu có thay đổi).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-bold tracking-wide text-slate-700 uppercase">
                1. Chọn loại hình chấm &amp; định mức chuẩn <span className="text-rose-600">*</span>
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PREVIEW_PAYMENT_RATES.map((rate) => {
                  const Icon = CATEGORY_ICONS[rate.category_code];
                  const isSelected = watchedRateCategory === rate.category_code;
                  return (
                    <button
                      key={rate.rate_id}
                      type="button"
                      onClick={() => handleSelectRateCategory(rate.category_code)}
                      className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-ctump-700 bg-gradient-to-br from-ctump-50 to-sky-50/70 ring-2 ring-ctump-600/25 shadow-sm"
                          : "border-slate-200 bg-white hover:border-ctump-300 hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                            isSelected
                              ? "bg-ctump-800 text-white shadow-xs"
                              : "bg-slate-100 text-slate-600 group-hover:bg-ctump-100 group-hover:text-ctump-800"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            isSelected
                              ? "bg-ctump-800 text-white"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {formatVnd(rate.payment_rate, false)}đ
                        </span>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm font-bold text-slate-900">
                          {rate.short_label}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                          {rate.work_type}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-ctump-100 bg-ctump-50/60 p-4">
              <div className="min-w-[240px] flex-1">
                <label className="mb-1.5 block text-xs font-bold text-ctump-900">
                  Định mức áp dụng (đồng / sinh viên) – Nhập số nếu có thay đổi
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative w-52">
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={watchedCustomRate}
                      onChange={(e) =>
                        handleCustomRateChange(Number(e.target.value))
                      }
                      className="h-10 w-full rounded-xl border border-ctump-300 bg-white px-3.5 pr-14 text-right font-mono text-sm font-bold text-ctump-900 focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-200"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                      đồng
                    </span>
                  </div>
                  {isRateCustomized ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleResetStandardRate}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Đặt lại mức chuẩn ({formatVnd(selectedRateObj.payment_rate, false)}đ)
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Đang dùng định mức chuẩn
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                <Globe2 className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  <strong>Quy tắc Lớp Ấn Độ:</strong> Nhân <strong>Hệ số 2</strong> định mức (VD:{" "}
                  {formatVnd((Number(watchedCustomRate) || 0) * 2)}/SV).
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Năm học <span className="text-rose-600">*</span>
                </label>
                <select
                  {...form.register("academic_year")}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                >
                  <option value="2026-2027">2026-2027</option>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2027-2028">2027-2028</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Học kỳ <span className="text-rose-600">*</span>
                </label>
                <select
                  {...form.register("semester")}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                >
                  <option value="HK1">Học kỳ I</option>
                  <option value="HK2">Học kỳ II</option>
                  <option value="HK3">HK III</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Đợt / Lần thi <span className="text-rose-600">*</span>
                </label>
                <select
                  {...form.register("exam_attempt")}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                >
                  <option value="Lần 1">Lần 1</option>
                  <option value="Lần 2">Lần 2</option>
                  <option value="Đợt bổ sung">Đợt bổ sung</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <CalendarRange className="h-3.5 w-3.5 text-ctump-700" />
                  Thời gian tổ chức từ ngày <span className="text-rose-600">*</span>
                </label>
                <input
                  type="date"
                  {...form.register("org_date_from")}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <CalendarRange className="h-3.5 w-3.5 text-ctump-700" />
                  Đến ngày <span className="text-rose-600">*</span>
                </label>
                <input
                  type="date"
                  {...form.register("org_date_to")}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Học phần mặc định <span className="text-rose-600">*</span>
                </label>
                <select
                  value={watchedSubjectId}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                >
                  {PREVIEW_SUBJECTS.map((subj) => (
                    <option key={subj.subject_id} value={subj.subject_id}>
                      {subj.subject_code} – {subj.subject_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-ctump-900">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ctump-50 text-ctump-700">
                  <Table2 className="h-4 w-4" />
                </span>
                Phần C – Bảng chiết tính chi tiết ({selectedRateObj.short_label})
              </CardTitle>
              <CardDescription>
                Cột dữ liệu khớp 100% file Excel CTUMP. Công thức: <strong>Thành tiền = Số lượng SV × Định mức × Hệ số</strong>.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleDownloadQuickTemplate}
              >
                <Download className="h-4 w-4" />
                Tải file mẫu Excel
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => setImportOpen(true)}
              >
                <Upload className="h-4 w-4" />
                Import Excel / CSV
              </Button>
              <Button type="button" size="sm" variant="primary" onClick={handleAddRow}>
                <Plus className="h-4 w-4" />
                Thêm dòng lớp học
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="admin-table w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="w-10 px-2.5 py-3 text-center">STT</th>
                    <th className="min-w-[165px] px-2.5 py-3">Tên học phần</th>
                    <th className="w-24 px-2.5 py-3">Mã HP</th>
                    <th className="min-w-[175px] px-2.5 py-3">Lớp học</th>
                    <th className="w-24 px-2.5 py-3 text-right">SL SV</th>
                    <th className="w-32 px-2.5 py-3 text-right">Định mức (đ)</th>
                    <th className="w-36 px-2.5 py-3 text-center">Hệ số / Ấn Độ</th>
                    <th className="w-36 px-2.5 py-3 text-right">Thành tiền</th>
                    <th className="min-w-[155px] px-2.5 py-3">Ghi chú</th>
                    <th className="w-12 px-2 py-3 text-center">Xóa</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field, index) => {
                    const row = watchedDetails[index];
                    const coeff = Number(row?.coefficient) || 1;
                    const rowAmount =
                      (Number(row?.number_of_papers) || 0) *
                      (Number(row?.payment_rate) || 0) *
                      coeff;
                    const rowErr = form.formState.errors.details?.[index];

                    return (
                      <tr key={field.id} className="align-top">
                        <td className="px-2.5 py-3 text-center font-semibold text-slate-500">
                          {index + 1}
                        </td>
                        <td className="px-2.5 py-2.5">
                          <input
                            type="text"
                            {...form.register(`details.${index}.subject_name`)}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm focus:border-ctump-700 focus:outline-none"
                          />
                        </td>
                        <td className="px-2.5 py-2.5">
                          <input
                            type="text"
                            {...form.register(`details.${index}.subject_code`)}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 font-mono text-xs font-semibold text-slate-800 focus:border-ctump-700 focus:outline-none"
                          />
                        </td>
                        <td className="px-2.5 py-2.5">
                          <select
                            value={row?.class_id ?? ""}
                            onChange={(e) => handleClassSelect(index, e.target.value)}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-sm focus:border-ctump-700 focus:outline-none"
                          >
                            {row?.class_id &&
                            !PREVIEW_CLASSES.some((c) => c.class_id === row.class_id) ? (
                              <option value={row.class_id}>
                                {row.class_code} – {row.class_name}
                              </option>
                            ) : null}
                            {PREVIEW_CLASSES.map((cls) => (
                              <option key={cls.class_id} value={cls.class_id}>
                                {cls.class_code} – {cls.class_name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2.5 py-2.5">
                          <input
                            type="number"
                            min={1}
                            {...form.register(`details.${index}.number_of_papers`, {
                              valueAsNumber: true,
                            })}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2 text-right text-sm font-semibold focus:border-ctump-700 focus:outline-none"
                          />
                          {rowErr?.number_of_papers ? (
                            <p className="mt-1 text-right text-[11px] text-rose-600">
                              {rowErr.number_of_papers.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-2.5 py-2.5">
                          <input
                            type="number"
                            min={1000}
                            step={1000}
                            {...form.register(`details.${index}.payment_rate`, {
                              valueAsNumber: true,
                            })}
                            className="h-9 w-full rounded-lg border border-ctump-200 bg-ctump-50/40 px-2 text-right font-mono text-sm font-semibold text-ctump-900 focus:border-ctump-700 focus:bg-white focus:outline-none"
                            title="Có thể nhập trực tiếp định mức khác nếu có thay đổi"
                          />
                        </td>
                        <td className="px-2.5 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleToggleIndianClass(index)}
                            className={`inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border px-2 text-xs font-bold transition-all cursor-pointer ${
                              row?.is_indian_class
                                ? "border-amber-400 bg-amber-100 text-amber-900 shadow-2xs"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300 hover:bg-amber-50/60"
                            }`}
                            title="Bật để áp dụng Hệ số 2 cho Lớp Ấn Độ"
                          >
                            <Globe2 className="h-3.5 w-3.5" />
                            {row?.is_indian_class ? "Ấn Độ (×2)" : "Thường (×1)"}
                          </button>
                        </td>
                        <td className="px-2.5 py-3 text-right font-bold text-ctump-900">
                          {formatVnd(rowAmount)}
                        </td>
                        <td className="px-2.5 py-2.5">
                          <input
                            type="text"
                            {...form.register(`details.${index}.notes`)}
                            placeholder="Ghi chú..."
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs focus:border-ctump-700 focus:outline-none"
                          />
                        </td>
                        <td className="px-2 py-2.5 text-center">
                          <button
                            type="button"
                            disabled={fields.length <= 1}
                            onClick={() => remove(index)}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
                            title="Xóa dòng này"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {form.formState.errors.details?.root ? (
              <div className="flex items-center gap-2 px-5 py-3 text-xs text-rose-600">
                <AlertCircle className="h-4 w-4" />
                {form.formState.errors.details.root.message}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ctump-50 text-ctump-700">
                <Landmark className="h-4 w-4" />
              </span>
              Phần D – Thông tin thanh toán &amp; Ngân hàng (Mẫu C18-HD)
            </CardTitle>
            <CardDescription>
              Chọn loại đề nghị (Tạm ứng / Thanh toán / Hoàn tạm ứng) và đối chiếu tài khoản nhận tiền.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Hình thức đề nghị <span className="text-rose-600">*</span>
                </label>
                <select
                  {...form.register("payment_type")}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                >
                  <option value="THANH_TOAN">Thanh toán</option>
                  <option value="TAM_UNG">Tạm ứng</option>
                  <option value="HOAN_TAM_UNG">Hoàn tạm ứng</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Đã tạm ứng (nếu có – đồng)
                </label>
                <input
                  type="number"
                  min={0}
                  {...form.register("advance_amount", { valueAsNumber: true })}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-right text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Hoàn tạm ứng (nếu có – đồng)
                </label>
                <input
                  type="number"
                  min={0}
                  {...form.register("refund_amount", { valueAsNumber: true })}
                  className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-right text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Tên tài khoản nhận tiền</p>
                <p className="mt-0.5 font-bold text-slate-900">
                  {lecturer.bank_account_name}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Số tài khoản</p>
                <p className="mt-0.5 font-mono font-bold text-ctump-800">
                  {lecturer.bank_account_number}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Chi nhánh ngân hàng</p>
                <p className="mt-0.5 font-medium text-slate-800">
                  {lecturer.bank_name}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-ctump-200 bg-gradient-to-br from-ctump-50/80 to-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ctump-800 text-white">
                <Calculator className="h-4 w-4" />
              </span>
              Phần E – Tổng hợp kinh phí đề nghị thanh toán
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-ctump-100 bg-white p-4 shadow-2xs">
                <p className="text-xs font-medium text-slate-500">
                  Tổng số lớp / Sinh viên
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {fields.length} dòng • {totalPapers} SV
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {watchedDetails.filter((d) => d.is_indian_class).length > 0
                    ? `Có ${watchedDetails.filter((d) => d.is_indian_class).length} dòng Lớp Ấn Độ (×2)`
                    : "Hệ số 1 tiêu chuẩn"}
                </p>
              </div>
              <div className="rounded-xl border border-ctump-200 bg-white p-4 shadow-2xs sm:col-span-2">
                <p className="text-xs font-semibold text-slate-500">
                  Tổng tiền đề nghị ({PAYMENT_CATEGORY_LABELS[watchedPaymentType]} – {selectedRateObj.short_label})
                </p>
                <p className="mt-1 text-2xl font-extrabold text-ctump-800">
                  {formatVnd(totalAmount)}
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  <strong>Viết bằng chữ:</strong>{" "}
                  <span className="italic font-medium">{amountInWords || "—"}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ctump-100 pt-4">
              <Button type="button" variant="outline" onClick={handleSaveDraft}>
                <Save className="h-4 w-4" />
                Lưu bản nháp
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="h-4 w-4" />
                Xem trước biểu mẫu
              </Button>
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleRequestSubmitModal}
              >
                <Send className="h-4 w-4" />
                Gửi Trưởng Bộ môn
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        size="lg"
        title="Xem trước dữ liệu kết xuất bộ biểu mẫu CTUMP"
        description="Kiểm tra số liệu trước khi gửi Trưởng Bộ môn & Phòng Đào tạo Đại học xác nhận."
        footer={
          <Button variant="primary" onClick={() => setPreviewOpen(false)}>
            Đóng xem trước
          </Button>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-center text-xs font-bold text-ctump-900 uppercase">
              {selectedRateObj.sheet_title}
            </p>
            <p className="mt-1 text-center text-xs text-slate-600">
              {SEMESTER_LABELS[watchedSemester]} – Năm học {watchedAcademicYear} • Tổ chức từ{" "}
              {formatDateVn(watchedOrgFrom)} đến {formatDateVn(watchedOrgTo)}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3">
              <p>
                <span className="text-slate-500">Họ tên:</span>{" "}
                <strong>{lecturer.full_name}</strong>
              </p>
              <p>
                <span className="text-slate-500">Đơn vị:</span>{" "}
                <strong>{lecturer.department_name} – {lecturer.faculty_name}</strong>
              </p>
              <p>
                <span className="text-slate-500">Tổng số SV:</span>{" "}
                <strong>{totalPapers} sinh viên</strong>
              </p>
              <p>
                <span className="text-slate-500">Tổng kinh phí:</span>{" "}
                <strong className="text-ctump-800">{formatVnd(totalAmount)}</strong>
              </p>
            </div>
            <p className="mt-2 border-t border-slate-200 pt-2">
              <span className="text-slate-500">Bằng chữ:</span>{" "}
              <em className="font-semibold text-slate-900">{amountInWords}</em>
            </p>
          </div>
          <p className="text-xs text-slate-500">
            Bộ chứng từ đầy đủ gồm: <strong>Giấy đề nghị chi tiền</strong>,{" "}
            <strong>Bảng kê chứng từ chi tiền</strong>,{" "}
            <strong>Mẫu số C18-HD</strong> và{" "}
            <strong>Bảng chiết tính + Danh sách cán bộ ký nhận</strong> — chỉ mở khóa tải sau khi đủ xác nhận 2 cấp.
          </p>
        </div>
      </Modal>

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        size="xl"
        title="Import bảng chiết tính từ file Excel / CSV"
        description="Tải lên file chiết tính của Bộ môn hoặc giảng viên (.xlsx, .xls, .csv) để tự động đổ dữ liệu vào Phần C."
      >
        <ExcelImportPanel
          defaultCategory={watchedRateCategory}
          defaultRate={Number(watchedCustomRate) || selectedRateObj.payment_rate}
          rows={importStagingRows}
          onRowsChange={setImportStagingRows}
          showLecturerColumn={false}
          onApplyToForm={handleApplyImportedRows}
        />
      </Modal>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Xác nhận gửi hồ sơ tới Trưởng Bộ môn?"
        description="Sau khi gửi, hồ sơ sẽ chuyển sang trạng thái chờ Trưởng Bộ môn xác nhận."
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Kiểm tra lại
            </Button>
            <Button variant="primary" onClick={handleConfirmSubmit}>
              <Send className="h-4 w-4" />
              Xác nhận gửi hồ sơ
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-slate-700">
          <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p>
              <strong>Loại hình:</strong> {selectedRateObj.work_type}
            </p>
            <p>
              <strong>Thời gian:</strong> {SEMESTER_LABELS[watchedSemester]} • Năm học {watchedAcademicYear} ({formatDateVn(watchedOrgFrom)} → {formatDateVn(watchedOrgTo)})
            </p>
            <p>
              <strong>Số dòng chi tiết:</strong> {fields.length} lớp •{" "}
              <strong>Tổng SL SV:</strong> {totalPapers} SV
            </p>
            <p>
              <strong>Tổng tiền đề nghị:</strong>{" "}
              <span className="font-bold text-ctump-800">{formatVnd(totalAmount)}</span>
            </p>
            <p>
              <strong>Bằng chữ:</strong> <span className="italic">{amountInWords}</span>
            </p>
          </div>
        </div>
      </Modal>
    </AppShell>
  );
     }
