"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FilePlus2,
  FolderKanban,
  RotateCcw,
  FileCheck2,
  UserCircle2,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Info,
  Bell,
} from "lucide-react";
import { CtumpBrand } from "@/components/layout/ctump-logo";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types/kttx";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

const LECTURER_NAV: NavItem[] = [
  { label: "Tổng quan", href: "/dashboard", icon: LayoutDashboard },
  { label: "Tạo hồ sơ KTTX", href: "/requests/new", icon: FilePlus2 },
  { label: "Hồ sơ của tôi", href: "/requests", icon: FolderKanban },
  {
    label: "Hồ sơ chờ chỉnh sửa",
    href: "/requests?filter=returned",
    icon: RotateCcw,
    badge: "1",
  },
  {
    label: "Hồ sơ đã hoàn tất",
    href: "/requests?filter=completed",
    icon: FileCheck2,
  },
  { label: "Thông tin cá nhân", href: "/profile", icon: UserCircle2 },
];

const ROLE_PORTAL_NAV: { role: UserRole; label: string; href: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { role: "LECTURER", label: "Cổng Giảng viên", href: "/dashboard", icon: LayoutDashboard },
  { role: "HEAD_DEPARTMENT", label: "Trưởng Bộ môn", href: "/approvals/head", icon: ClipboardCheck },
  { role: "TRAINING_DEPARTMENT", label: "Phòng Đào tạo", href: "/approvals/training", icon: GraduationCap },
  { role: "ADMIN", label: "Quản trị hệ thống", href: "/admin", icon: ShieldCheck },
];

export function AppShell({
  activePortal,
  pageTitle,
  pageSubtitle,
  headerActions,
  children,
}: {
  activePortal: UserRole;
  pageTitle: string;
  pageSubtitle?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems: NavItem[] =
    activePortal === "LECTURER"
      ? LECTURER_NAV
      : activePortal === "HEAD_DEPARTMENT"
      ? [
          {
            label: "Hồ sơ chờ duyệt (Bộ môn)",
            href: "/approvals/head",
            icon: ClipboardCheck,
            badge: "1",
          },
          { label: "Chuyển sang Cổng Giảng viên", href: "/dashboard", icon: LayoutDashboard },
          { label: "Thông tin cá nhân", href: "/profile", icon: UserCircle2 },
        ]
      : activePortal === "TRAINING_DEPARTMENT"
      ? [
          {
            label: "Kiểm tra & Duyệt (Phòng ĐT)",
            href: "/approvals/training",
            icon: GraduationCap,
            badge: "2",
          },
          { label: "Tất cả hồ sơ đã duyệt", href: "/requests", icon: FolderKanban },
        ]
      : [
          { label: "Quản trị hệ thống", href: "/admin", icon: ShieldCheck },
          { label: "Duyệt Phòng Đào tạo", href: "/approvals/training", icon: GraduationCap },
          { label: "Duyệt Trưởng Bộ môn", href: "/approvals/head", icon: ClipboardCheck },
          { label: "Cổng Giảng viên", href: "/dashboard", icon: LayoutDashboard },
        ];

  const currentActor =
    activePortal === "HEAD_DEPARTMENT"
      ? { name: "PGS.TS. Lê Thị Hồng Nhung", email: "lthnhung@ctump.edu.vn", role: "Trưởng Bộ môn Nội" }
      : activePortal === "TRAINING_DEPARTMENT"
      ? { name: "ThS. Nguyễn Thị Thanh Thảo", email: "phongdaotao@ctump.edu.vn", role: "Chuyên viên Phòng Đào tạo" }
      : activePortal === "ADMIN"
      ? { name: "Quản trị viên Hệ thống", email: "admin-kttx@ctump.edu.vn", role: "Quản trị hệ thống" }
      : { name: "TS. Trần Minh Quân", email: "tmquan@ctump.edu.vn", role: "Giảng viên – Bộ môn Nội" };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Banner trạng thái Giai đoạn 1 trung thực theo Nguyên tắc #10 */}
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Giai đoạn 1 – Giao diện mẫu (Vercel Preview):</strong> Hệ thống đang ở chế độ duyệt giao diện và quy trình.{" "}
              <span className="underline decoration-amber-400">
                Chưa kết nối Google OAuth, Google Sheets và Google Drive thật
              </span>{" "}
              (sẽ tích hợp ở Giai đoạn 2–3 sau khi hoàn tất cấu hình Google Cloud & 3 biểu mẫu DOC gốc).
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-amber-800">Xem nhanh theo vai trò:</span>
            {ROLE_PORTAL_NAV.map((item) => {
              const isActive = activePortal === item.role;
              return (
                <Link
                  key={item.role}
                  href={item.href}
                  className={cn(
                    "rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
                    isActive
                      ? "bg-ctump-800 text-white"
                      : "bg-white/80 text-amber-950 hover:bg-white border border-amber-200"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Sidebar Desktop */}
        <aside className="hidden w-68 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
          <div className="border-b border-slate-100 px-5 py-4">
            <Link href="/dashboard">
              <CtumpBrand compact />
            </Link>
          </div>

          <nav className="flex-1 space-y-1 p-3">
            <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Danh mục chức năng
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  !item.href.includes("?") &&
                  pathname.startsWith(item.href) &&
                  item.href !== "/requests");
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-ctump-50 text-ctump-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        isActive ? "text-ctump-800" : "text-slate-400"
                      )}
                    />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-800">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          {/* Footer user card */}
          <div className="border-t border-slate-100 p-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="truncate text-sm font-semibold text-slate-900">
                {currentActor.name}
              </p>
              <p className="truncate text-xs text-slate-500">
                {currentActor.email}
              </p>
              <p className="mt-1 inline-flex rounded bg-ctump-100 px-1.5 py-0.5 text-[11px] font-medium text-ctump-800">
                {currentActor.role}
              </p>
            </div>
            <Link
              href="/login"
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              Màn hình Đăng nhập (@ctump.edu.vn)
            </Link>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-50 flex w-72 flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                <CtumpBrand compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 space-y-1 p-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-slate-500" />
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-semibold text-orange-800">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>
        ) : null}

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
            <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                  aria-label="Mở menu điều hướng"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
                    {pageTitle}
                  </h1>
                  {pageSubtitle ? (
                    <p className="truncate text-xs text-slate-500 sm:text-sm">
                      {pageSubtitle}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
                  title="Thông báo hệ thống"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
                </button>
                {headerActions}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>

          <footer className="border-t border-slate-200 bg-white px-6 py-3.5 text-center text-xs text-slate-500">
            CTUMP – KTTX Payment Management System • Trường Đại học Y Dược Cần Thơ • Hệ thống quản lý hồ sơ thanh toán tiền chấm kiểm tra thường xuyên
          </footer>
        </div>
      </div>
    </div>
  );
}
