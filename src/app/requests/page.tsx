"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, FilePlus2, Eye, Filter, Globe2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/kttx/status-badge";
import { RequestDetailModal } from "@/components/kttx/request-detail-modal";
import { PREVIEW_LECTURERS, PREVIEW_REQUESTS } from "@/lib/preview-data";
import { formatDateVn, formatVnd } from "@/lib/utils";
import { RATE_CATEGORY_BADGES, SEMESTER_LABELS } from "@/lib/workflow";
import type { KttxRequest } from "@/types/kttx";

function MyRequestsContent() {
  const searchParams = useSearchParams();
  const initialFilterParam = searchParams.get("filter");
  const mappedInitial =
    initialFilterParam === "returned"
      ? "RETURNED"
      : initialFilterParam === "completed"
      ? "COMPLETED"
      : "ALL";

  const lecturer = PREVIEW_LECTURERS[0];
  const allMine = PREVIEW_REQUESTS.filter(
    (r) => r.lecturer_email === lecturer.email
  );

  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<string>(mappedInitial);
  const [selectedRequest, setSelectedRequest] = React.useState<KttxRequest | null>(null);

  React.useEffect(() => {
    setStatusFilter(mappedInitial);
  }, [mappedInitial]);

  const filtered = allMine.filter((req) => {
    const matchText =
      req.request_code.toLowerCase().includes(query.toLowerCase()) ||
      req.subject_name_snapshot.toLowerCase().includes(query.toLowerCase()) ||
      req.subject_code_snapshot.toLowerCase().includes(query.toLowerCase());
    const matchStatus =
      statusFilter === "ALL"
        ? true
        : statusFilter === "RETURNED"
        ? req.status === "RETURNED_TO_LECTURER"
        : statusFilter === "COMPLETED"
        ? req.status === "COMPLETED" || req.status === "GENERATED"
        : statusFilter === "PENDING"
        ? req.status === "HEAD_DEPARTMENT_REVIEW" ||
          req.status === "TRAINING_DEPARTMENT_REVIEW" ||
          req.status === "SUBMITTED"
        : req.status === statusFilter;
    return matchText && matchStatus;
  });

  return (
    <AppShell
      activePortal="LECTURER"
      pageTitle={
        statusFilter === "RETURNED"
          ? "Hồ sơ chờ chỉnh sửa"
          : statusFilter === "COMPLETED"
          ? "Hồ sơ đã hoàn tất"
          : "Hồ sơ KTTX và TH của tôi"
      }
      pageSubtitle="Quản lý danh sách hồ sơ kê khai thanh toán chấm KTTX và chấm thi Thực hành"
      headerActions={
        <Link href="/requests/new">
          <Button>
            <FilePlus2 className="h-4 w-4" />
            Tạo hồ sơ KTTX &amp; TH mới
          </Button>
        </Link>
      }
    >
      <div className="space-y-4">
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="relative min-w-[240px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo mã hồ sơ, mã học phần hoặc tên học phần..."
                className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm focus:border-ctump-700 focus:outline-none focus:ring-2 focus:ring-ctump-100"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400" />
              {[
                { key: "ALL", label: "Tất cả" },
                { key: "PENDING", label: "Đang chờ duyệt" },
                { key: "RETURNED", label: "Cần chỉnh sửa" },
                { key: "COMPLETED", label: "Đã hoàn tất" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    statusFilter === tab.key
                      ? "bg-ctump-800 text-white shadow-xs"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="admin-table w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="px-4 py-3">Mã hồ sơ</th>
                    <th className="px-4 py-3">Loại hình / Học phần &amp; Lớp</th>
                    <th className="px-4 py-3">Năm học / HK</th>
                    <th className="px-4 py-3 text-right">Số lượng SV</th>
                    <th className="px-4 py-3 text-right">Tổng tiền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        Không tìm thấy hồ sơ nào khớp với điều kiện lọc.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((req) => {
                      const rateBadge = RATE_CATEGORY_BADGES[req.rate_category];
                      const hasIndian = req.details.some((d) => d.is_indian_class);
                      return (
                        <tr key={req.request_id}>
                          <td className="px-4 py-3.5">
                            <span className="font-mono text-xs font-bold text-ctump-800">
                              {req.request_code}
                            </span>
                            <p className="text-[11px] text-slate-400">
                              v{req.version} • {formatDateVn(req.updated_at)}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold ${rateBadge.className}`}
                              >
                                {rateBadge.label}
                              </span>
                              {hasIndian ? (
                                <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                                  <Globe2 className="h-3 w-3" />
                                  Ấn Độ ×2
                                </span>
                              ) : null}
                            </div>
                            <p className="mt-1 font-semibold text-slate-900">
                              {req.subject_code_snapshot} – {req.subject_name_snapshot}
                            </p>
                            <p className="text-xs text-slate-500">
                              {req.details.map((d) => d.class_code).join(", ")}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">
                            <p className="font-medium">{req.academic_year}</p>
                            <p className="text-xs text-slate-500">
                              {SEMESTER_LABELS[req.semester] ?? req.semester}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-right font-semibold">
                            {req.total_papers} SV
                          </td>
                          <td className="px-4 py-3.5 text-right font-bold text-ctump-900">
                            {formatVnd(req.total_amount)}
                          </td>
                          <td className="px-4 py-3.5">
                            <StatusBadge status={req.status} short />
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedRequest(req)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Xem chi tiết
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <RequestDetailModal
        request={selectedRequest}
        open={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
      />
    </AppShell>
  );
}

export default function MyRequestsPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-500">
          Đang tải danh sách hồ sơ...
        </div>
      }
    >
      <MyRequestsContent />
    </React.Suspense>
  );
}
