"use client";

import * as React from "react";
import {
  FileText,
  Lock,
  CheckCircle2,
  RotateCcw,
  XCircle,
  Clock,
  Building2,
  Landmark,
  AlertTriangle,
  Globe2,
  FileSpreadsheet,
  CalendarRange,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/kttx/status-badge";
import { WorkflowStepper } from "@/components/kttx/workflow-stepper";
import { formatDateTimeVn, formatDateVn, formatVnd } from "@/lib/utils";
import {
  PAYMENT_CATEGORY_LABELS,
  RATE_CATEGORY_BADGES,
  SEMESTER_LABELS,
} from "@/lib/workflow";
import { PREVIEW_PAYMENT_RATES } from "@/lib/preview-data";
import type { KttxRequest } from "@/types/kttx";

export function RequestDetailModal({
  request,
  open,
  onClose,
  footerActions,
}: {
  request: KttxRequest | null;
  open: boolean;
  onClose: () => void;
  footerActions?: React.ReactNode;
}) {
  if (!request) return null;

  const canDownloadOfficial = request.status === "GENERATED";
  const rateBadge = RATE_CATEGORY_BADGES[request.rate_category];
  const rateInfo = PREVIEW_PAYMENT_RATES.find(
    (r) => r.category_code === request.rate_category
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={`Chi tiết hồ sơ ${request.request_code}`}
      description={`Phiên bản v${request.version} • Cập nhật lần cuối: ${formatDateTimeVn(request.updated_at)}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
          {footerActions}
        </>
      }
    >
      <div className="space-y-6">
        {/* Trạng thái & Tiến độ */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Tiến độ xử lý
              </span>
              <span
                className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${rateBadge.className}`}
              >
                {rateBadge.label}
              </span>
            </div>
            <StatusBadge status={request.status} />
          </div>
          <WorkflowStepper status={request.status} />
        </div>

        {/* Lý do trả hồ sơ */}
        {request.status === "RETURNED_TO_LECTURER" && request.last_return_reason ? (
          <div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
            <div>
              <p className="font-semibold">Yêu cầu chỉnh sửa hồ sơ:</p>
              <p className="mt-1">{request.last_return_reason}</p>
            </div>
          </div>
        ) : null}

        {/* Thông tin chung & Ngân hàng */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ctump-800">
              <Building2 className="h-4 w-4" />
              Thông tin giảng viên &amp; Tổ chức chấm
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Giảng viên:</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {request.lecturer_name} ({request.employee_code})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Đơn vị:</dt>
                <dd className="text-right font-medium text-slate-800">
                  {request.department_name_snapshot} – {request.faculty_name_snapshot}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Năm học / Học kỳ:</dt>
                <dd className="text-right font-medium text-slate-800">
                  {request.academic_year} • {SEMESTER_LABELS[request.semester] ?? request.semester}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="flex items-center gap-1 text-slate-500">
                  <CalendarRange className="h-3.5 w-3.5" />
                  Thời gian tổ chức:
                </dt>
                <dd className="text-right font-medium text-slate-800">
                  {formatDateVn(request.org_date_from)} → {formatDateVn(request.org_date_to)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Học phần:</dt>
                <dd className="text-right font-semibold text-slate-900">
                  {request.subject_code_snapshot} – {request.subject_name_snapshot}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Loại công việc:</dt>
                <dd className="text-right text-slate-700">{request.work_type}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ctump-800">
              <Landmark className="h-4 w-4" />
              Thông tin thanh toán &amp; Mẫu C18-HD
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Hình thức đề nghị:</dt>
                <dd className="font-semibold text-slate-900">
                  {PAYMENT_CATEGORY_LABELS[request.payment_type]}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Tên tài khoản:</dt>
                <dd className="font-semibold text-slate-900">
                  {request.bank_account_snapshot.bank_account_name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Số tài khoản:</dt>
                <dd className="font-mono font-bold text-ctump-800">
                  {request.bank_account_snapshot.bank_account_number}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Ngân hàng:</dt>
                <dd className="text-right text-slate-800">
                  {request.bank_account_snapshot.bank_name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Đã tạm ứng / Hoàn ứng:</dt>
                <dd className="text-right text-slate-700">
                  {formatVnd(request.advance_amount)} / {formatVnd(request.refund_amount)}
                </dd>
              </div>
              {request.notes ? (
                <div className="border-t border-slate-100 pt-2">
                  <dt className="text-xs text-slate-500">Ghi chú:</dt>
                  <dd className="mt-0.5 text-slate-700">{request.notes}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>

        {/* Bảng chiết tính chi tiết chuẩn cột file Excel CTUMP */}
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900">
              {rateInfo?.sheet_title ?? "Bảng chiết tính chi tiết"}
            </h4>
            <span className="text-xs text-slate-500">
              Thành tiền = Số lượng SV × Định mức × Hệ số
            </span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="admin-table w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="px-3 py-2.5 text-center">STT</th>
                  <th className="px-3 py-2.5">Tên học phần</th>
                  <th className="px-3 py-2.5">Mã HP</th>
                  <th className="px-3 py-2.5">Lớp</th>
                  <th className="px-3 py-2.5 text-right">SL SV</th>
                  <th className="px-3 py-2.5 text-right">Định mức</th>
                  <th className="px-3 py-2.5 text-center">Hệ số</th>
                  <th className="px-3 py-2.5 text-right">Thành tiền</th>
                  <th className="px-3 py-2.5">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {request.details.map((row, index) => (
                  <tr key={row.detail_id}>
                    <td className="px-3 py-2.5 text-center text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">
                      {row.subject_name}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-700">
                      {row.subject_code}
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="font-semibold text-slate-900">{row.class_code}</span>
                      {row.is_indian_class ? (
                        <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                          <Globe2 className="h-2.5 w-2.5" />
                          Ấn Độ
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold">
                      {row.number_of_papers}
                    </td>
                    <td className="px-3 py-2.5 text-right text-slate-700">
                      {formatVnd(row.payment_rate, false)}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-bold ${
                          row.coefficient > 1
                            ? "bg-amber-100 text-amber-900"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        ×{row.coefficient}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-ctump-900">
                      {formatVnd(row.amount)}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-600">
                      {row.notes || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-ctump-50/70">
                <tr>
                  <td colSpan={4} className="px-3 py-3 font-bold text-ctump-900">
                    Tổng cộng
                  </td>
                  <td className="px-3 py-3 text-right font-bold text-ctump-900">
                    {request.total_papers} SV
                  </td>
                  <td colSpan={2} />
                  <td className="px-3 py-3 text-right text-base font-bold text-ctump-800">
                    {formatVnd(request.total_amount)}
                  </td>
                  <td />
                </tr>
                <tr>
                  <td
                    colSpan={9}
                    className="border-t border-ctump-100 px-3 py-2 text-xs text-slate-700"
                  >
                    <strong>Bằng chữ:</strong>{" "}
                    <span className="italic font-medium">{request.amount_in_words}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Bộ 4 biểu mẫu chuẩn theo file Excel CTUMP */}
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Bộ biểu mẫu thanh toán chuẩn CTUMP (Word / Excel &amp; PDF)
              </h4>
              <p className="text-xs text-slate-500">
                Chỉ kết xuất khi có đủ xác nhận của Trưởng Bộ môn và Phòng Đào tạo Đại học. Giữ trống khu vực chữ ký tay khi in.
              </p>
            </div>
            {!canDownloadOfficial ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                <Lock className="h-3.5 w-3.5" />
                Chưa mở khóa kết xuất
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              {
                code: "Biểu mẫu 1",
                title: "Giấy đề nghị chi tiền (kèm Phần duyệt chi của Trường)",
                icon: FileText,
              },
              {
                code: "Biểu mẫu 2",
                title: "Bảng kê chứng từ chi tiền",
                icon: FileText,
              },
              {
                code: "Mẫu số C18-HD",
                title: "Bảng tổng hợp thanh toán chấm KTTX, chấm thi Thực hành",
                icon: FileSpreadsheet,
              },
              {
                code: "Bảng chiết tính + Ký nhận",
                title: `${rateInfo?.short_label ?? "Chiết tính"} & Danh sách cán bộ ký nhận`,
                icon: FileSpreadsheet,
              },
            ].map((doc) => {
              const Icon = doc.icon;
              return (
                <div
                  key={doc.code}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ctump-100 text-ctump-800">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-ctump-800">{doc.code}</p>
                      <p className="text-xs font-medium text-slate-800">{doc.title}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant={canDownloadOfficial ? "secondary" : "outline"}
                      disabled={!canDownloadOfficial}
                      className="flex-1 text-[11px]"
                    >
                      Tải DOCX/XLSX
                    </Button>
                    <Button
                      size="sm"
                      variant={canDownloadOfficial ? "primary" : "outline"}
                      disabled={!canDownloadOfficial}
                      className="flex-1 text-[11px]"
                    >
                      Tải PDF
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Lịch sử phê duyệt */}
        <div>
          <h4 className="mb-2 text-sm font-bold text-slate-900">
            Lịch sử xác nhận &amp; phê duyệt
          </h4>
          {request.approvals.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
              <Clock className="h-4 w-4" />
              Hồ sơ chưa có bản ghi phê duyệt nào.
            </div>
          ) : (
            <div className="space-y-2.5">
              {request.approvals.map((item) => (
                <div
                  key={item.approval_id}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-sm"
                >
                  {item.action === "APPROVED" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : item.action === "RETURNED" ? (
                    <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <p className="font-semibold text-slate-900">
                        {item.approver_name}{" "}
                        <span className="font-normal text-slate-500">
                          (
                          {item.approval_role === "HEAD_DEPARTMENT"
                            ? "Trưởng Bộ môn"
                            : "Phòng Đào tạo Đại học"}
                          )
                        </span>
                      </p>
                      <span className="text-xs text-slate-400">
                        {formatDateTimeVn(item.approved_at)} • v{item.request_version}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-700">{item.comment}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
