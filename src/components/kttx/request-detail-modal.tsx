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
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/kttx/status-badge";
import { WorkflowStepper } from "@/components/kttx/workflow-stepper";
import { formatDateTimeVn, formatVnd } from "@/lib/utils";
import { PAYMENT_CATEGORY_LABELS, SEMESTER_LABELS } from "@/lib/workflow";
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
            <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Tiến độ xử lý hồ sơ
            </span>
            <StatusBadge status={request.status} />
          </div>
          <WorkflowStepper status={request.status} />
        </div>

        {/* Lý do trả hồ sơ (nếu có) */}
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
              Thông tin giảng viên & Công việc
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Giảng viên:</dt>
                <dd className="text-right font-medium text-slate-900">
                  {request.lecturer_name} ({request.employee_code})
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Email CTUMP:</dt>
                <dd className="text-right text-slate-700">{request.lecturer_email}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Đơn vị:</dt>
                <dd className="text-right font-medium text-slate-800">
                  {request.department_name_snapshot} – {request.faculty_name_snapshot}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Năm học / Học kỳ:</dt>
                <dd className="text-right text-slate-800">
                  {request.academic_year} • {SEMESTER_LABELS[request.semester] ?? request.semester} • Tháng {request.month}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Môn học / Lần thi:</dt>
                <dd className="text-right font-medium text-slate-900">
                  {request.subject_name_snapshot} ({request.exam_attempt})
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
              Thông tin thanh toán & Ngân hàng
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Hình thức đề nghị:</dt>
                <dd className="font-medium text-slate-900">
                  {PAYMENT_CATEGORY_LABELS[request.payment_type]}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Tên tài khoản:</dt>
                <dd className="font-medium text-slate-900">
                  {request.bank_account_snapshot.bank_account_name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Số tài khoản:</dt>
                <dd className="font-mono font-semibold text-ctump-800">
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

        {/* Bảng chiết tính chi tiết */}
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Bảng chiết tính chi tiết theo lớp học
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="admin-table w-full text-left text-sm">
              <thead>
                <tr>
                  <th className="px-3.5 py-2.5 text-center">STT</th>
                  <th className="px-3.5 py-2.5">Mã lớp / Tên lớp</th>
                  <th className="px-3.5 py-2.5">Nội dung công việc</th>
                  <th className="px-3.5 py-2.5 text-right">Số bài</th>
                  <th className="px-3.5 py-2.5 text-right">Định mức</th>
                  <th className="px-3.5 py-2.5 text-right">Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {request.details.map((row, index) => (
                  <tr key={row.detail_id}>
                    <td className="px-3.5 py-2.5 text-center text-slate-500">
                      {index + 1}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="font-semibold text-slate-900">{row.class_code}</span>
                      <p className="text-xs text-slate-500">{row.class_name}</p>
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-700">{row.work_description}</td>
                    <td className="px-3.5 py-2.5 text-right font-medium">
                      {row.number_of_papers}
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-slate-700">
                      {formatVnd(row.payment_rate)}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900">
                      {formatVnd(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-ctump-50/70">
                <tr>
                  <td colSpan={3} className="px-3.5 py-3 font-semibold text-ctump-900">
                    Tổng cộng
                  </td>
                  <td className="px-3.5 py-3 text-right font-bold text-ctump-900">
                    {request.total_papers} bài
                  </td>
                  <td className="px-3.5 py-3" />
                  <td className="px-3.5 py-3 text-right text-base font-bold text-ctump-800">
                    {formatVnd(request.total_amount)}
                  </td>
                </tr>
                <tr>
                  <td colSpan={6} className="border-t border-ctump-100 px-3.5 py-2 text-xs text-slate-700">
                    <strong>Bằng chữ:</strong>{" "}
                    <span className="italic">{request.amount_in_words}</span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Bộ 3 biểu mẫu đầu ra */}
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">
                Bộ 3 biểu mẫu thanh toán chính thức (Word & PDF)
              </h4>
              <p className="text-xs text-slate-500">
                Chỉ kết xuất khi hồ sơ có đủ xác nhận của Trưởng Bộ môn và Phòng Đào tạo. Vị trí ký tay được giữ trống để in và ký trực tiếp.
              </p>
            </div>
            {!canDownloadOfficial ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                <Lock className="h-3.5 w-3.5" />
                Chưa mở khóa kết xuất
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                code: "Mẫu 01-HD",
                title: "Giấy đề nghị chi tiền",
                file: "TEMPLATE_01_HD.docx",
              },
              {
                code: "Mẫu C02-HD",
                title: "Bảng kê chứng từ thanh toán",
                file: "TEMPLATE_C02_HD.docx",
              },
              {
                code: "Bảng chiết tính",
                title: "Chiết tính tiền chấm KTTX",
                file: "TEMPLATE_CALCULATION_KTTX.docx",
              },
            ].map((doc) => (
              <div
                key={doc.code}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50/70 p-3"
              >
                <div className="flex items-start gap-2.5">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ctump-700" />
                  <div>
                    <p className="text-xs font-semibold text-ctump-800">{doc.code}</p>
                    <p className="text-xs font-medium text-slate-800">{doc.title}</p>
                  </div>
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    size="sm"
                    variant={canDownloadOfficial ? "secondary" : "outline"}
                    disabled={!canDownloadOfficial}
                    className="flex-1 text-[11px]"
                    title={
                      canDownloadOfficial
                        ? "Sẽ tải DOCX từ Google Drive ở Giai đoạn 6"
                        : "Hồ sơ chưa đủ xác nhận của Trưởng Bộ môn & Phòng Đào tạo"
                    }
                  >
                    Tải DOCX
                  </Button>
                  <Button
                    size="sm"
                    variant={canDownloadOfficial ? "primary" : "outline"}
                    disabled={!canDownloadOfficial}
                    className="flex-1 text-[11px]"
                    title={
                      canDownloadOfficial
                        ? "Sẽ tải PDF từ Google Drive ở Giai đoạn 6"
                        : "Hồ sơ chưa đủ xác nhận của Trưởng Bộ môn & Phòng Đào tạo"
                    }
                  >
                    Tải PDF
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Lịch sử phê duyệt */}
        <div>
          <h4 className="mb-2 text-sm font-semibold text-slate-900">
            Lịch sử xác nhận & phê duyệt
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
                            : "Phòng Đào tạo"}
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
