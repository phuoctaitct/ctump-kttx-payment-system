"use client";

import * as React from "react";
import Link from "next/link";
import {
  FilePlus2,
  FolderOpen,
  Clock,
  GraduationCap,
  RotateCcw,
  FileCheck2,
  Eye,
  Landmark,
  UserCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/kttx/status-badge";
import { RequestDetailModal } from "@/components/kttx/request-detail-modal";
import { PREVIEW_LECTURERS, PREVIEW_REQUESTS } from "@/lib/preview-data";
import { formatDateVn, formatVnd } from "@/lib/utils";
import { SEMESTER_LABELS } from "@/lib/workflow";
import type { KttxRequest } from "@/types/kttx";

export default function LecturerDashboardPage() {
  const lecturer = PREVIEW_LECTURERS[0];
  const myRequests = PREVIEW_REQUESTS.filter(
    (r) => r.lecturer_email === lecturer.email
  );
  const [selectedRequest, setSelectedRequest] = React.useState<KttxRequest | null>(null);

  const stats = [
    {
      label: "Tổng số hồ sơ",
      value: myRequests.length,
      icon: FolderOpen,
      tone: "text-ctump-800 bg-ctump-50",
    },
    {
      label: "Đang chờ Trưởng Bộ môn",
      value: myRequests.filter(
        (r) => r.status === "SUBMITTED" || r.status === "HEAD_DEPARTMENT_REVIEW"
      ).length,
      icon: Clock,
      tone: "text-amber-700 bg-amber-50",
    },
    {
      label: "Đang chờ Phòng Đào tạo",
      value: myRequests.filter(
        (r) =>
          r.status === "HEAD_DEPARTMENT_APPROVED" ||
          r.status === "TRAINING_DEPARTMENT_REVIEW"
      ).length,
      icon: GraduationCap,
      tone: "text-indigo-700 bg-indigo-50",
    },
    {
      label: "Cần chỉnh sửa",
      value: myRequests.filter((r) => r.status === "RETURNED_TO_LECTURER").length,
      icon: RotateCcw,
      tone: "text-orange-700 bg-orange-50",
    },
    {
      label: "Đã hoàn tất",
      value: myRequests.filter(
        (r) => r.status === "COMPLETED" || r.status === "GENERATED"
      ).length,
      icon: FileCheck2,
      tone: "text-emerald-700 bg-emerald-50",
    },
  ];

  return (
    <AppShell
      activePortal="LECTURER"
      pageTitle="Tổng quan hồ sơ KTTX"
      pageSubtitle={`Xin chào, ${lecturer.full_name} • ${lecturer.department_name} – ${lecturer.faculty_name}`}
      headerActions={
        <Link href="/requests/new">
          <Button>
            <FilePlus2 className="h-4 w-4" />
            Tạo hồ sơ KTTX mới
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* 5 thẻ thống kê theo Phần VIII */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="flex items-center justify-between p-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      {stat.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">
                      {stat.value}
                    </p>
                  </div>
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Thông tin giảng viên đồng bộ từ LECTURERS */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Thông tin giảng viên (Đồng bộ từ CSDL)</CardTitle>
                <CardDescription>
                  Tự động điền khi tạo hồ sơ thanh toán tiền chấm KTTX.
                </CardDescription>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <UserCheck className="h-3.5 w-3.5" />
                Đang hoạt động
              </span>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Họ và tên</p>
                <p className="font-semibold text-slate-900">{lecturer.full_name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mã giảng viên</p>
                <p className="font-mono font-medium text-slate-800">
                  {lecturer.employee_code}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email công vụ CTUMP</p>
                <p className="text-slate-800">{lecturer.email}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Bộ môn / Khoa</p>
                <p className="font-medium text-slate-900">
                  {lecturer.department_name} – {lecturer.faculty_name}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Landmark className="h-4 w-4 text-ctump-700" />
                Tài khoản nhận thanh toán
              </CardTitle>
              <CardDescription>
                Dùng cho Mẫu 01-HD – Giấy đề nghị chi tiền
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div>
                <p className="text-xs text-slate-500">Tên tài khoản</p>
                <p className="font-semibold text-slate-900">
                  {lecturer.bank_account_name}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Số tài khoản</p>
                <p className="font-mono text-base font-bold text-ctump-800">
                  {lecturer.bank_account_number}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Ngân hàng</p>
                <p className="text-slate-700">{lecturer.bank_name}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Danh sách hồ sơ gần đây */}
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Hồ sơ KTTX gần đây của tôi</CardTitle>
              <CardDescription>
                Theo dõi trạng thái xác nhận của Trưởng Bộ môn, Phòng Đào tạo và tải bộ 3 biểu mẫu sau khi hoàn tất.
              </CardDescription>
            </div>
            <Link href="/requests">
              <Button variant="outline" size="sm">
                Xem tất cả hồ sơ
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="admin-table w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className="px-4 py-3">Mã hồ sơ</th>
                    <th className="px-4 py-3">Môn học / Đợt</th>
                    <th className="px-4 py-3">Năm học / HK</th>
                    <th className="px-4 py-3 text-right">Số bài</th>
                    <th className="px-4 py-3 text-right">Tổng tiền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {myRequests.map((req) => (
                    <tr key={req.request_id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs font-semibold text-ctump-800">
                          {req.request_code}
                        </span>
                        <p className="text-[11px] text-slate-400">
                          Ngày tạo: {formatDateVn(req.created_at)} • v{req.version}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">
                          {req.subject_name_snapshot}
                        </p>
                        <p className="text-xs text-slate-500">
                          {req.exam_attempt} • {req.details.length} lớp
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {req.academic_year}
                        <p className="text-xs text-slate-500">
                          {SEMESTER_LABELS[req.semester] ?? req.semester} (T.{req.month})
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-slate-800">
                        {req.total_papers}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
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
                          Chi tiết
                        </Button>
                      </td>
                    </tr>
                  ))}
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
        footerActions={
          selectedRequest?.status === "RETURNED_TO_LECTURER" ? (
            <Link href="/requests/new">
              <Button variant="warning">Chỉnh sửa & Gửi lại hồ sơ</Button>
            </Link>
          ) : undefined
        }
      />
    </AppShell>
  );
}
