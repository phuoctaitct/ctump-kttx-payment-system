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
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";
import {
  PREVIEW_CLASSES,
  PREVIEW_LECTURERS,
  PREVIEW_PAYMENT_RATES,
  PREVIEW_SUBJECTS,
} from "@/lib/preview-data";
import { createRequestSchema, type CreateRequestInput } from "@/lib/validations/request";
import { formatVnd, numberToVietnameseWords } from "@/lib/utils";
import { PAYMENT_CATEGORY_LABELS, SEMESTER_LABELS } from "@/lib/workflow";

export default function NewKttxRequestPage() {
  const lecturer = PREVIEW_LECTURERS[0];
  const deptSubjects = PREVIEW_SUBJECTS.filter(
    (s) => s.department_id === lecturer.department_id
  );
  const defaultRate = PREVIEW_PAYMENT_RATES[0];

  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [actionBanner, setActionBanner] = React.useState<{
    type: "draft" | "submit";
    message: string;
  } | null>(null);

  const form = useForm<CreateRequestInput>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      academic_year: "2026-2027",
      semester: "HK1",
      month: "12/2026",
      work_type: defaultRate.work_type,
      subject_id: deptSubjects[0]?.subject_id ?? "",
      exam_attempt: "Lần 1",
      payment_type: "THANH_TOAN",
      advance_amount: 0,
      refund_amount: 0,
      notes: "",
      details: [
        {
          class_id: PREVIEW_CLASSES[0].class_id,
          class_code: PREVIEW_CLASSES[0].class_code,
          class_name: PREVIEW_CLASSES[0].class_name,
          work_description: "Chấm bài kiểm tra thường xuyên lần 1",
          number_of_papers: 60,
          payment_rate: defaultRate.payment_rate,
          notes: "",
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "details",
  });

  const watchedDetails = form.watch("details");
  const watchedWorkType = form.watch("work_type");
  const watchedSubjectId = form.watch("subject_id");
  const watchedPaymentType = form.watch("payment_type");
  const watchedAcademicYear = form.watch("academic_year");
  const watchedSemester = form.watch("semester");
  const watchedMonth = form.watch("month");
  const watchedExamAttempt = form.watch("exam_attempt");

  const selectedRateObj = React.useMemo(
    () =>
      PREVIEW_PAYMENT_RATES.find((r) => r.work_type === watchedWorkType) ??
      defaultRate,
    [watchedWorkType, defaultRate]
  );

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
      sum + (Number(row.number_of_papers) || 0) * (Number(row.payment_rate) || 0),
    0
  );
  const amountInWords = numberToVietnameseWords(totalAmount);

  const handleWorkTypeChange = (newWorkType: string) => {
    form.setValue("work_type", newWorkType);
    const rate = PREVIEW_PAYMENT_RATES.find((r) => r.work_type === newWorkType);
    if (rate) {
      watchedDetails.forEach((_, index) => {
        form.setValue(`details.${index}.payment_rate`, rate.payment_rate);
      });
    }
  };

  const handleClassSelect = (index: number, classId: string) => {
    const cls = PREVIEW_CLASSES.find((c) => c.class_id === classId);
    if (cls) {
      form.setValue(`details.${index}.class_id`, cls.class_id);
      form.setValue(`details.${index}.class_code`, cls.class_code);
      form.setValue(`details.${index}.class_name`, cls.class_name);
    }
  };

  const handleAddRow = () => {
    const fallbackClass = availableClasses[0] ?? PREVIEW_CLASSES[0];
    append({
      class_id: fallbackClass.class_id,
      class_code: fallbackClass.class_code,
      class_name: fallbackClass.class_name,
      work_description: `Chấm KTTX ${watchedExamAttempt.toLowerCase()}`,
      number_of_papers: 40,
      payment_rate: selectedRateObj.payment_rate,
      notes: "",
    });
  };

  const handleSaveDraft = async () => {
    const valid = await form.trigger();
    if (!valid) return;
    setActionBanner({
      type: "draft",
      message:
        "Biểu mẫu đã hợp lệ (Zod validation). Ở Giai đoạn 3, thao tác này sẽ gọi POST /api/requests để lưu bản nháp trực tiếp vào Google Sheets (Sheet REQUESTS & REQUEST_DETAILS).",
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
        "Đã kiểm tra hợp lệ toàn bộ 5 phần kê khai. Ở Giai đoạn 3–5, hệ thống sẽ gửi hồ sơ tới Trưởng Bộ môn Nội kèm Idempotency-Key và ghi nhật ký AUDIT_LOGS trên Google Sheets.",
    });
  };

  const selectedSubject = PREVIEW_SUBJECTS.find(
    (s) => s.subject_id === watchedSubjectId
  );

  return (
    <AppShell
      activePortal="LECTURER"
      pageTitle="Tạo hồ sơ thanh toán tiền chấm KTTX"
      pageSubtitle="Hoàn thiện đầy đủ 5 phần thông tin dưới đây để lưu nháp hoặc gửi Trưởng Bộ môn xác nhận"
    >
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        {actionBanner ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="flex-1">
              <p className="font-semibold">
                {actionBanner.type === "draft"
                  ? "Kiểm tra lưu nháp thành công (Giai đoạn 1 Preview)"
                  : "Xác nhận gửi hồ sơ thành công (Giai đoạn 1 Preview)"}
              </p>
              <p className="mt-0.5 text-emerald-800">{actionBanner.message}</p>
            </div>
          </div>
        ) : null}

        {/* PHẦN A – Thông tin giảng viên */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <UserCheck className="h-4 w-4 text-ctump-700" />
              Phần A – Thông tin giảng viên
            </CardTitle>
            <CardDescription>
              Tự động truy xuất từ cơ sở dữ liệu giảng viên (Sheet LECTURERS) – không cần nhập tay.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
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
                className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5"
              >
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="mt-0.5 font-medium text-slate-900">{item.value}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* PHẦN B – Thông tin công việc */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <Briefcase className="h-4 w-4 text-ctump-700" />
              Phần B – Thông tin công việc
            </CardTitle>
            <CardDescription>
              Định mức chi trả được tự động áp dụng theo loại công việc đã được Quản trị viên cấu hình theo quyết định hiện hành.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Năm học <span className="text-rose-600">*</span>
              </label>
              <select
                {...form.register("academic_year")}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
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
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
              >
                <option value="HK1">Học kỳ I</option>
                <option value="HK2">Học kỳ II</option>
                <option value="HK_HE">Học kỳ Hè</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tháng thực hiện <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                {...form.register("month")}
                placeholder="VD: 12/2026"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Loại công việc (theo cấu hình định mức) <span className="text-rose-600">*</span>
              </label>
              <select
                value={watchedWorkType}
                onChange={(e) => handleWorkTypeChange(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
              >
                {PREVIEW_PAYMENT_RATES.map((rate) => (
                  <option key={rate.rate_id} value={rate.work_type}>
                    {rate.work_type} — {formatVnd(rate.payment_rate)}/bài ({rate.approval_reference})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Lần thi / Đợt kiểm tra <span className="text-rose-600">*</span>
              </label>
              <select
                {...form.register("exam_attempt")}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
              >
                <option value="Lần 1">Lần 1</option>
                <option value="Lần 2">Lần 2</option>
                <option value="Kiểm tra bổ sung">Kiểm tra bổ sung</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Môn học <span className="text-rose-600">*</span>
              </label>
              <select
                {...form.register("subject_id")}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
              >
                {deptSubjects.map((subj) => (
                  <option key={subj.subject_id} value={subj.subject_id}>
                    {subj.subject_code} – {subj.subject_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Ghi chú hồ sơ
              </label>
              <input
                type="text"
                {...form.register("notes")}
                placeholder="Ghi chú bổ sung (nếu có)"
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
              />
            </div>
          </CardContent>
        </Card>

        {/* PHẦN C – Chi tiết lớp học */}
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-ctump-900">
                <Table2 className="h-4 w-4 text-ctump-700" />
                Phần C – Chi tiết lớp học & Bảng chiết tính
              </CardTitle>
              <CardDescription>
                Cho phép thêm nhiều lớp học trong cùng một hồ sơ. Công thức: Thành tiền = Số bài × Định mức.
              </CardDescription>
            </div>
            <Button type="button" size="sm" variant="secondary" onClick={handleAddRow}>
              <Plus className="h-4 w-4" />
              Thêm dòng lớp học
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="admin-table w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="w-12 px-3 py-3 text-center">STT</th>
                    <th className="min-w-[180px] px-3 py-3">Lớp học</th>
                    <th className="w-28 px-3 py-3">Mã lớp</th>
                    <th className="min-w-[220px] px-3 py-3">Nội dung công việc</th>
                    <th className="w-28 px-3 py-3 text-right">Số bài</th>
                    <th className="w-36 px-3 py-3 text-right">Định mức (đồng)</th>
                    <th className="w-36 px-3 py-3 text-right">Thành tiền</th>
                    <th className="w-14 px-3 py-3 text-center">Xóa</th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field, index) => {
                    const row = watchedDetails[index];
                    const rowAmount =
                      (Number(row?.number_of_papers) || 0) *
                      (Number(row?.payment_rate) || 0);
                    const rowErr = form.formState.errors.details?.[index];

                    return (
                      <tr key={field.id} className="align-top">
                        <td className="px-3 py-3 text-center font-medium text-slate-500">
                          {index + 1}
                        </td>
                        <td className="px-3 py-2.5">
                          <select
                            value={row?.class_id ?? ""}
                            onChange={(e) => handleClassSelect(index, e.target.value)}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm focus:border-ctump-700 focus:outline-none"
                          >
                            {availableClasses.map((cls) => (
                              <option key={cls.class_id} value={cls.class_id}>
                                {cls.class_name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            readOnly
                            {...form.register(`details.${index}.class_code`)}
                            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 font-mono text-xs font-semibold text-slate-700"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            {...form.register(`details.${index}.work_description`)}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm focus:border-ctump-700 focus:outline-none"
                          />
                          {rowErr?.work_description ? (
                            <p className="mt-1 text-xs text-rose-600">
                              {rowErr.work_description.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min={1}
                            {...form.register(`details.${index}.number_of_papers`, {
                              valueAsNumber: true,
                            })}
                            className="h-9 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-right text-sm font-medium focus:border-ctump-700 focus:outline-none"
                          />
                          {rowErr?.number_of_papers ? (
                            <p className="mt-1 text-right text-xs text-rose-600">
                              {rowErr.number_of_papers.message}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            readOnly
                            {...form.register(`details.${index}.payment_rate`, {
                              valueAsNumber: true,
                            })}
                            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-right text-sm text-slate-700"
                            title="Định mức được quản trị viên cấu hình theo quyết định phê duyệt"
                          />
                        </td>
                        <td className="px-3 py-3 text-right font-semibold text-ctump-900">
                          {formatVnd(rowAmount)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            disabled={fields.length <= 1}
                            onClick={() => remove(index)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 cursor-pointer"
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

        {/* PHẦN D – Thông tin thanh toán */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <Landmark className="h-4 w-4 text-ctump-700" />
              Phần D – Thông tin thanh toán & Ngân hàng
            </CardTitle>
            <CardDescription>
              Chọn loại đề nghị thanh toán và đối chiếu thông tin tài khoản nhận tiền cho Mẫu 01-HD.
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
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                >
                  <option value="THANH_TOAN">Thanh toán</option>
                  <option value="TAM_UNG">Tạm ứng</option>
                  <option value="HOAN_TAM_UNG">Hoàn tạm ứng</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Số tiền đã tạm ứng (đồng)
                </label>
                <input
                  type="number"
                  min={0}
                  {...form.register("advance_amount", { valueAsNumber: true })}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-right text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Số tiền hoàn ứng (đồng)
                </label>
                <input
                  type="number"
                  min={0}
                  {...form.register("refund_amount", { valueAsNumber: true })}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-right text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-3">
              <div>
                <p className="text-xs text-slate-500">Tên tài khoản nhận tiền</p>
                <p className="mt-0.5 font-semibold text-slate-900">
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
                <p className="text-xs text-slate-500">Ngân hàng</p>
                <p className="mt-0.5 font-medium text-slate-800">
                  {lecturer.bank_name}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* PHẦN E – Tổng hợp & Gửi hồ sơ */}
        <Card className="border-ctump-200 bg-ctump-50/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-ctump-900">
              <Calculator className="h-4 w-4 text-ctump-700" />
              Phần E – Tổng hợp số tiền đề nghị thanh toán
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-ctump-100 bg-white p-4">
                <p className="text-xs font-medium text-slate-500">Tổng số lớp / dòng chi tiết</p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {fields.length} dòng ({totalPapers} bài)
                </p>
              </div>
              <div className="rounded-xl border border-ctump-100 bg-white p-4 sm:col-span-2">
                <p className="text-xs font-medium text-slate-500">
                  Tổng tiền đề nghị ({PAYMENT_CATEGORY_LABELS[watchedPaymentType]})
                </p>
                <p className="mt-1 text-2xl font-bold text-ctump-800">
                  {formatVnd(totalAmount)}
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  <strong>Bằng chữ:</strong>{" "}
                  <span className="italic">{amountInWords || "—"}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-ctump-100 pt-4">
              <Button type="button" variant="outline" onClick={handleSaveDraft}>
                <Save className="h-4 w-4" />
                Lưu nháp
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="h-4 w-4" />
                Xem trước hồ sơ
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleRequestSubmitModal}
              >
                <Send className="h-4 w-4" />
                Gửi Trưởng Bộ môn
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {/* Modal Xem trước tổng hợp */}
      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        size="lg"
        title="Xem trước dữ liệu kết xuất 3 biểu mẫu"
        description="Kiểm tra tính chính xác của số bài, định mức, thành tiền và số tiền bằng chữ trước khi gửi duyệt."
        footer={
          <Button variant="primary" onClick={() => setPreviewOpen(false)}>
            Đóng xem trước
          </Button>
        }
      >
        <div className="space-y-4 text-sm">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold text-ctump-800 uppercase">
              Bản tóm tắt đồng bộ cho Mẫu 01-HD, C02-HD & Bảng chiết tính KTTX
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <p><span className="text-slate-500">Họ tên:</span> <strong>{lecturer.full_name}</strong></p>
              <p><span className="text-slate-500">Đơn vị:</span> <strong>{lecturer.department_name} – {lecturer.faculty_name}</strong></p>
              <p><span className="text-slate-500">Môn học:</span> <strong>{selectedSubject?.subject_name ?? "—"}</strong></p>
              <p><span className="text-slate-500">Thời gian:</span> <strong>{watchedAcademicYear} • {SEMESTER_LABELS[watchedSemester]} • T.{watchedMonth}</strong></p>
              <p><span className="text-slate-500">Tổng số bài:</span> <strong>{totalPapers} bài</strong></p>
              <p><span className="text-slate-500">Tổng tiền:</span> <strong className="text-ctump-800">{formatVnd(totalAmount)}</strong></p>
            </div>
            <p className="mt-2 border-t border-slate-200 pt-2">
              <span className="text-slate-500">Bằng chữ:</span>{" "}
              <em className="font-medium text-slate-900">{amountInWords}</em>
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Lưu ý: Bộ 3 file Word (.docx) và PDF chính thức theo đúng khuôn mẫu gốc của Trường chỉ được phép kết xuất sau khi cả <strong>Trưởng Bộ môn</strong> và <strong>Phòng Đào tạo</strong> hoàn tất xác nhận.
          </p>
        </div>
      </Modal>

      {/* Hộp thoại xác nhận trước khi gửi Trưởng Bộ môn */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Xác nhận gửi hồ sơ tới Trưởng Bộ môn?"
        description="Sau khi gửi, hồ sơ sẽ chuyển sang trạng thái chờ Trưởng Bộ môn xác nhận và tạm khóa chỉnh sửa cho đến khi có phản hồi."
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
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
            <p><strong>Môn học:</strong> {selectedSubject?.subject_name ?? "—"} ({watchedExamAttempt})</p>
            <p><strong>Số dòng chi tiết:</strong> {fields.length} lớp • <strong>Tổng số bài:</strong> {totalPapers} bài</p>
            <p><strong>Tổng số tiền đề nghị:</strong> <span className="font-bold text-ctump-800">{formatVnd(totalAmount)}</span></p>
            <p><strong>Bằng chữ:</strong> <span className="italic">{amountInWords}</span></p>
          </div>
          <p className="text-xs text-slate-500">
            Bằng việc xác nhận gửi, bạn cam kết số lượng bài chấm và thông tin kê khai là chính xác theo thực tế giảng dạy và chấm điểm.
          </p>
        </div>
      </Modal>
    </AppShell>
  );
}
