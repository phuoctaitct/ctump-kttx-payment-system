"use client";

import * as React from "react";
import {
  Search,
  Eye,
  CheckCircle2,
  RotateCcw,
  XCircle,
  ClipboardCheck,
  FileDown,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/kttx/status-badge";
import { RequestDetailModal } from "@/components/kttx/request-detail-modal";
import {
  ApprovalActionModal,
  type ApprovalActionType,
} from "@/components/kttx/approval-action-modal";
import { PREVIEW_DEPARTMENTS, PREVIEW_REQUESTS } from "@/lib/preview-data";
import { formatVnd } from "@/lib/utils";
import { SEMESTER_LABELS } from "@/lib/workflow";
import type { KttxRequest } from "@/types/kttx";

export default function TrainingDepartmentApprovalPage() {
  // Chỉ hiển thị hồ sơ đã được Trưởng Bộ môn xác nhận (bắt buộc đúng quy trình)
  const [requests, setRequests] = React.useState<KttxRequest[]>(() =>
    PREVIEW_REQUESTS.filter(
      (r) =>
        r.status === "HEAD_DEPARTMENT_APPROVED" ||
        r.status === "TRAINING_DEPARTMENT_REVIEW" ||
        r.status === "COMPLETED" ||
        r.status === "GENERATED"
    )
  );
  const [search, setSearch] = React.useState("");
  const [departmentFilter, setDepartmentFilter] = React.useState("ALL");
  const [selectedDetail, setSelectedDetail] = React.useState<KttxRequest | null>(null);
  const [actionModal, setActionModal] = React.useState<{
    request: KttxRequest;
    action: ApprovalActionType;
  } | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const filtered = requests.filter((req) => {
    const matchDept =
      departmentFilter === "ALL" || req.department_id === departmentFilter;
    const matchText =
      req.request_code.toLowerCase().includes(search.toLowerCase()) ||
      req.lecturer_name.toLowerCase().includes(search.toLowerCase()) ||
      req.subject_name_snapshot.toLowerCase().includes(search.toLowerCase());
    return matchDept && matchText;
  });

  const handleConfirmAction = ({
    action,
    comment,
    returnTarget,
  }: {
    action: ApprovalActionType;
    comment: string;
    returnTarget?: "LECTURER" | "HEAD_DEPARTMENT";
  }) => {
    if (!actionModal) return;
    const target = actionModal.request;
    const nextStatus =
      action === "APPROVE"
        ? "GENERATED"
        : action === "RETURN"
        ? returnTarget === "HEAD_DEPARTMENT"
          ? "HEAD_DEPARTMENT_REVIEW"
          : "RETURNED_TO_LECTURER"
        : "REJECTED";

    setRequests((prev) =>
      prev.map((item) =>
        item.request_id === target.request_id
          ? {
              ...item,
              status: nextStatus,
              completed_at:
                action === "APPROVE" ? new Date().toISOString() : item.completed_at,
              last_return_reason: action === "RETURN" ? comment : item.last_return_reason,
              approvals: [
                ...item.approvals,
                {
                  approval_id: `preview-td-${Date.now()}`,
                  request_id: item.request_id,
                  approver_email: "phongdaotao@ctump.edu.vn",
                  approver_name: "ThS. Nguyễn Thị Thanh Thảo",
                  approval_role: "TRAINING_DEPARTMENT",
                  action:
                    action === "APPROVE"
                      ? "APPROVED"
                      : action === "RETURN"
                      ? "RETURNED"
                      : "REJECTED",
                  comment:
                    comment ||
                    "Phòng Đào tạo đã kiểm tra lớp, số bài, định mức và phép tính hợp lệ.",
                  approved_at: new Date().toISOString(),
                  request_version: item.version,
                },
              ],
            }
          : item
      )
    );

    setFeedback(
      action === "APPROVE"
        ? `[Xem trước Giai đoạn 1] Phòng Đào tạo đã xác nhận hoàn tất ${target.request_code}. Ở Giai đoạn 6, hệ thống sẽ tự động kết xuất 3 file DOCX + PDF lưu Google Drive và gửi thông báo cho giảng viên.`
        : `[Xem trước Giai đoạn 1] Đã xử lý yêu cầu đối với ${target.request_code} và lưu lịch sử kiểm tra.`
    );
    setActionModal(null);
  };

  return (
    <AppShell
      activePortal="TRAINING_DEPARTMENT"
      pageTitle="Kiểm tra & Xác nhận – Phòng Đào tạo"
      pageSubtitle="Chỉ hiển thị hồ sơ đã được Trưởng Bộ môn xác nhận • Kiểm tra lớp, môn, số bài, lần thi, định mức và phép tính"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            {
              title: "1. Đối chiếu lớp, môn học & lần thi",
              desc: "Xác minh khớp lịch giảng dạy, sĩ số lớp học phần và đợt kiểm tra thường xuyên.",
            },
            {
              title: "2. Kiểm tra số bài & định mức chi",
              desc: "Đối chiếu định mức đang hiệu lực theo Quyết định do Quản trị viên cấu hình.",
            },
            {
              title: "3. Xác nhận & Kích hoạt kết xuất",
              desc: "Chỉ sau khi Phòng Đào tạo xác nhận mới mở khóa kết xuất bộ 3 biểu mẫu Word/PDF.",
            },
          ].map((tip) => (
            <div
              key={tip.title}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
            >
              <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-ctump-700" />
              <div>
                <p className="font-semibold text-slate-900">{tip.title}</p>
                <p className="mt-0.5 text-slate-600">{tip.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {feedback ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {feedback}
          </div>
        ) : null}

        {/* Bộ lọc */}
        <Card>
          <CardContent className="grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã hồ sơ, giảng viên, môn học..."
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-ctump-700 focus:outline-none"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="ALL">Tất cả Bộ môn</option>
              {PREVIEW_DEPARTMENTS.map((dept) => (
                <option key={dept.department_id} value={dept.department_id}>
                  {dept.department_name} ({dept.faculty_name})
                </option>
              ))}
            </select>
          </CardContent>
        </Card>

        {/* Bảng duyệt Phòng Đào tạo */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="admin-table w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="px-4 py-3">Mã hồ sơ</th>
                    <th className="px-4 py-3">Giảng viên / Bộ môn</th>
                    <th className="px-4 py-3">Môn học / Lớp</th>
                    <th className="px-4 py-3">Năm học / HK</th>
                    <th className="px-4 py-3 text-right">Số bài</th>
                    <th className="px-4 py-3 text-right">Tổng tiền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((req) => {
                    const canApprove =
                      req.status === "HEAD_DEPARTMENT_APPROVED" ||
                      req.status === "TRAINING_DEPARTMENT_REVIEW";
                    return (
                      <tr key={req.request_id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-ctump-800">
                          {req.request_code}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-900">{req.lecturer_name}</p>
                          <p className="text-xs text-slate-500">
                            {req.department_name_snapshot}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-900">
                            {req.subject_name_snapshot} ({req.exam_attempt})
                          </p>
                          <p className="text-xs text-slate-500">
                            {req.details.map((d) => d.class_code).join(", ")}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {req.academic_year}
                          <p className="text-xs text-slate-500">
                            {SEMESTER_LABELS[req.semester] ?? req.semester}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-right font-medium">
                          {req.total_papers}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                          {formatVnd(req.total_amount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={req.status} short />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedDetail(req)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Kiểm tra
                            </Button>
                            {canApprove ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="success"
                                  onClick={() =>
                                    setActionModal({ request: req, action: "APPROVE" })
                                  }
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Xác nhận & Kết xuất
                                </Button>
                                <Button
                                  size="sm"
                                  variant="warning"
                                  onClick={() =>
                                    setActionModal({ request: req, action: "RETURN" })
                                  }
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  Trả hồ sơ
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() =>
                                    setActionModal({ request: req, action: "REJECT" })
                                  }
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Từ chối
                                </Button>
                              </>
                            ) : req.status === "GENERATED" ? (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setSelectedDetail(req)}
                              >
                                <FileDown className="h-3.5 w-3.5" />
                                Xem bộ 3 mẫu
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <RequestDetailModal
        request={selectedDetail}
        open={Boolean(selectedDetail)}
        onClose={() => setSelectedDetail(null)}
      />

      <ApprovalActionModal
        open={Boolean(actionModal)}
        onClose={() => setActionModal(null)}
        request={actionModal?.request ?? null}
        action={actionModal?.action ?? null}
        role="TRAINING_DEPARTMENT"
        onConfirm={handleConfirmAction}
      />
    </AppShell>
  );
}
