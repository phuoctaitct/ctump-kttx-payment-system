"use client";

import * as React from "react";
import {
  Search,
  Eye,
  CheckCircle2,
  RotateCcw,
  XCircle,
  ShieldAlert,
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
import { PREVIEW_REQUESTS } from "@/lib/preview-data";
import { formatVnd } from "@/lib/utils";
import { SEMESTER_LABELS } from "@/lib/workflow";
import type { KttxRequest } from "@/types/kttx";

export default function HeadDepartmentApprovalPage() {
  const managedDepartmentId = "DEPT_NOI";
  const [requests, setRequests] = React.useState<KttxRequest[]>(() =>
    PREVIEW_REQUESTS.filter((r) => r.department_id === managedDepartmentId)
  );
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [academicYear, setAcademicYear] = React.useState("2026-2027");
  const [selectedDetail, setSelectedDetail] = React.useState<KttxRequest | null>(null);
  const [actionModal, setActionModal] = React.useState<{
    request: KttxRequest;
    action: ApprovalActionType;
  } | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const filtered = requests.filter((req) => {
    const matchYear = academicYear === "ALL" || req.academic_year === academicYear;
    const matchStatus =
      statusFilter === "ALL" ? true : req.status === statusFilter;
    const matchText =
      req.request_code.toLowerCase().includes(search.toLowerCase()) ||
      req.lecturer_name.toLowerCase().includes(search.toLowerCase()) ||
      req.subject_name_snapshot.toLowerCase().includes(search.toLowerCase());
    return matchYear && matchStatus && matchText;
  });

  const handleConfirmAction = ({
    action,
    comment,
  }: {
    action: ApprovalActionType;
    comment: string;
  }) => {
    if (!actionModal) return;
    const target = actionModal.request;
    const nextStatus =
      action === "APPROVE"
        ? "TRAINING_DEPARTMENT_REVIEW"
        : action === "RETURN"
        ? "RETURNED_TO_LECTURER"
        : "REJECTED";

    setRequests((prev) =>
      prev.map((item) =>
        item.request_id === target.request_id
          ? {
              ...item,
              status: nextStatus,
              last_return_reason: action === "RETURN" ? comment : item.last_return_reason,
              approvals: [
                ...item.approvals,
                {
                  approval_id: `preview-${Date.now()}`,
                  request_id: item.request_id,
                  approver_email: "lthnhung@ctump.edu.vn",
                  approver_name: "PGS.TS. Lê Thị Hồng Nhung",
                  approval_role: "HEAD_DEPARTMENT",
                  action:
                    action === "APPROVE"
                      ? "APPROVED"
                      : action === "RETURN"
                      ? "RETURNED"
                      : "REJECTED",
                  comment:
                    comment || "Trưởng Bộ môn xác nhận hồ sơ hợp lệ.",
                  approved_at: new Date().toISOString(),
                  request_version: item.version,
                },
              ],
            }
          : item
      )
    );

    setFeedback(
      `[Xem trước Giai đoạn 1] Đã thực hiện thao tác "${
        action === "APPROVE"
          ? "Xác nhận chuyển Phòng Đào tạo"
          : action === "RETURN"
          ? "Trả hồ sơ cho Giảng viên"
          : "Từ chối hồ sơ"
      }" đối với ${target.request_code}.`
    );
    setActionModal(null);
  };

  return (
    <AppShell
      activePortal="HEAD_DEPARTMENT"
      pageTitle="Duyệt hồ sơ – Trưởng Bộ môn"
      pageSubtitle="Phạm vi phân quyền: Bộ môn Nội – Khoa Y (không hiển thị hồ sơ của bộ môn khác)"
    >
      <div className="space-y-5">
        <div className="flex items-start gap-2.5 rounded-xl border border-ctump-100 bg-ctump-50 p-3.5 text-xs text-ctump-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-ctump-700" />
          <p>
            <strong>Kiểm soát phạm vi RBAC:</strong> Hệ thống chỉ truy xuất các
            hồ sơ thuộc <strong>Bộ môn Nội</strong>. Khi kết nối Backend ở Giai
            đoạn 2–5, mọi yêu cầu duyệt hồ sơ ngoài bộ môn sẽ bị từ chối ở cấp
            API (HTTP 403 Forbidden).
          </p>
        </div>

        {feedback ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {feedback}
          </div>
        ) : null}

        {/* Bộ lọc đa tiêu chí */}
        <Card>
          <CardContent className="grid grid-cols-1 gap-3 p-4 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã hồ sơ, tên giảng viên, môn học..."
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-ctump-700 focus:outline-none"
              />
            </div>

            <select
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="2026-2027">Năm học 2026-2027</option>
              <option value="2025-2026">Năm học 2025-2026</option>
              <option value="ALL">Tất cả năm học</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="HEAD_DEPARTMENT_REVIEW">Chờ Trưởng Bộ môn duyệt</option>
              <option value="TRAINING_DEPARTMENT_REVIEW">Đã chuyển Phòng Đào tạo</option>
              <option value="RETURNED_TO_LECTURER">Đã trả giảng viên</option>
              <option value="GENERATED">Đã kết xuất hồ sơ</option>
            </select>
          </CardContent>
        </Card>

        {/* Bảng duyệt hồ sơ */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="admin-table w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="px-4 py-3">Mã hồ sơ</th>
                    <th className="px-4 py-3">Giảng viên</th>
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
                    const canAct =
                      req.status === "HEAD_DEPARTMENT_REVIEW" ||
                      req.status === "SUBMITTED";
                    return (
                      <tr key={req.request_id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-ctump-800">
                          {req.request_code}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-900">{req.lecturer_name}</p>
                          <p className="text-xs text-slate-500">{req.lecturer_email}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-900">{req.subject_name_snapshot}</p>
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
                              Chi tiết
                            </Button>
                            {canAct ? (
                              <>
                                <Button
                                  size="sm"
                                  variant="success"
                                  onClick={() =>
                                    setActionModal({ request: req, action: "APPROVE" })
                                  }
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Xác nhận
                                </Button>
                                <Button
                                  size="sm"
                                  variant="warning"
                                  onClick={() =>
                                    setActionModal({ request: req, action: "RETURN" })
                                  }
                                >
                                  <RotateCcw className="h-3.5 w-3.5" />
                                  Trả lại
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
        role="HEAD_DEPARTMENT"
        onConfirm={handleConfirmAction}
      />
    </AppShell>
  );
}
