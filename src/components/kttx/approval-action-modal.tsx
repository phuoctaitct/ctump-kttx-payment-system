"use client";

import * as React from "react";
import { CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { formatVnd } from "@/lib/utils";
import type { KttxRequest } from "@/types/kttx";

export type ApprovalActionType = "APPROVE" | "RETURN" | "REJECT";

export function ApprovalActionModal({
  open,
  onClose,
  request,
  action,
  role,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  request: KttxRequest | null;
  action: ApprovalActionType | null;
  role: "HEAD_DEPARTMENT" | "TRAINING_DEPARTMENT";
  onConfirm: (payload: {
    action: ApprovalActionType;
    comment: string;
    returnTarget?: "LECTURER" | "HEAD_DEPARTMENT";
  }) => void;
}) {
  const [comment, setComment] = React.useState("");
  const [returnTarget, setReturnTarget] = React.useState<"LECTURER" | "HEAD_DEPARTMENT">("LECTURER");
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setComment("");
      setReturnTarget("LECTURER");
      setError("");
    }
  }, [open, action, request?.request_id]);

  if (!request || !action) return null;

  const isReasonRequired = action === "RETURN" || action === "REJECT";

  const title =
    action === "APPROVE"
      ? role === "HEAD_DEPARTMENT"
        ? `Xác nhận duyệt hồ sơ ${request.request_code}`
        : `Phòng Đào tạo ĐH xác nhận hoàn tất ${request.request_code}`
      : action === "RETURN"
      ? `Trả hồ sơ ${request.request_code} để điều chỉnh`
      : `Từ chối hồ sơ ${request.request_code}`;

  const handleSubmit = () => {
    if (isReasonRequired && comment.trim().length < 5) {
      setError("Bắt buộc nhập lý do rõ ràng (tối thiểu 5 ký tự) để lưu lịch sử và thông báo cho người lập.");
      return;
    }
    onConfirm({
      action,
      comment: comment.trim(),
      returnTarget:
        action === "RETURN" && role === "TRAINING_DEPARTMENT"
          ? returnTarget
          : undefined,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={`Giảng viên: ${request.lecturer_name} • Tổng tiền: ${formatVnd(request.total_amount)} • Phiên bản v${request.version}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy bỏ
          </Button>
          <Button
            variant={
              action === "APPROVE"
                ? "success"
                : action === "RETURN"
                ? "warning"
                : "destructive"
            }
            onClick={handleSubmit}
          >
            {action === "APPROVE" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : action === "RETURN" ? (
              <RotateCcw className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            {action === "APPROVE"
              ? "Xác nhận duyệt"
              : action === "RETURN"
              ? "Xác nhận trả hồ sơ"
              : "Xác nhận từ chối"}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p>
            <strong>Loại hình:</strong> {request.work_type}
          </p>
          <p>
            <strong>Học phần:</strong> {request.subject_code_snapshot} – {request.subject_name_snapshot}
          </p>
          <p>
            <strong>Tổng SL SV:</strong> {request.total_papers} SV ({request.details.length} lớp)
          </p>
          <p>
            <strong>Tổng tiền:</strong>{" "}
            <span className="font-bold text-ctump-800">{formatVnd(request.total_amount)}</span>
          </p>
        </div>

        {action === "RETURN" && role === "TRAINING_DEPARTMENT" ? (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Đối tượng nhận hồ sơ điều chỉnh <span className="text-rose-600">*</span>
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
                <input
                  type="radio"
                  name="returnTarget"
                  checked={returnTarget === "LECTURER"}
                  onChange={() => setReturnTarget("LECTURER")}
                />
                <span className="text-xs font-medium text-slate-800">
                  Trả về Giảng viên chỉnh sửa
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
                <input
                  type="radio"
                  name="returnTarget"
                  checked={returnTarget === "HEAD_DEPARTMENT"}
                  onChange={() => setReturnTarget("HEAD_DEPARTMENT")}
                />
                <span className="text-xs font-medium text-slate-800">
                  Trả về Trưởng Bộ môn rà soát
                </span>
              </label>
            </div>
          </div>
        ) : null}

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {isReasonRequired
              ? "Nội dung yêu cầu chỉnh sửa / Lý do từ chối"
              : "Ghi chú xác nhận (tùy chọn)"}
            {isReasonRequired ? <span className="text-rose-600"> *</span> : null}
          </label>
          <textarea
            rows={4}
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError("");
            }}
            placeholder={
              isReasonRequired
                ? "Nhập rõ nội dung sai lệch (số lượng SV, mã học phần, định mức, hệ số Lớp Ấn Độ...) để điều chỉnh..."
                : "Nhập ghi chú kiểm tra (nếu cần)..."
            }
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
          />
          {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
        </div>

        {action === "APPROVE" ? (
          <p className="text-xs text-slate-500">
            Lưu ý: Xác nhận điện tử được lưu lịch sử phê duyệt (Sheet <code>APPROVALS</code>) và không thay thế chữ ký tay trên chứng từ giấy khi in thanh toán.
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
