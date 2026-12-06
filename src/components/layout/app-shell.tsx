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
  Sparkles,
  FileSpreadsheet,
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
  { label: "Tạo hồ sơ KTTX & TH", href: "/requests/new", icon: FilePlus2 },
  {
    label: "Nhập chiết tính Bộ môn",
    href: "/department/import",
    icon: FileSpreadsheet,
  },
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

const ROLE_PORTAL_NAV: {
  role: UserRole;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { role: "LECTURER", label: "Giảng viên", href: "/dashboard", icon: LayoutDashboard },
  { role: "HEAD_DEPARTMENT", label: "Trưởng Bộ môn", href: "/approvals/head", icon: ClipboardCheck },
  { role: "TRAINING_DEPARTMENT", label: "Phòng Đào tạo", href: "/approvals/training", icon: GraduationCap },
  { role: "ADMIN", label: "Quản trị viên", href: "/admin", icon: ShieldCheck },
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
          {
            label: "Nhập chiết tính Bộ môn",
            href: "/department/import",
            icon: FileSpreadsheet,
          },
          { label: "Tạo hồ sơ KTTX & TH", href: "/requests/new", icon: FilePlus2 },
          { label: "Cổng Giảng viên", href: "/dashboard", icon: LayoutDashboard },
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
          { label: "Tất cả hồ sơ KTTX & TH", href: "/requests", icon: FolderKanban },
        ]
      : [
          { label: "Quản trị hệ thống", href: "/admin", icon: ShieldCheck },
          {
            label: "Nhập chiết tính Bộ môn",
            href: "/department/import",
            icon: FileSpreadsheet,
          },
          { label: "Duyệt Phòng Đào tạo", href: "/approvals/training", icon: GraduationCap },
          { label: "Duyệt Trưởng Bộ môn", href: "/approvals/head", icon: ClipboardCheck },
          { label: "Cổng Giảng viên", href: "/dashboard", icon: LayoutDashboard },
        ];

  const currentActor =
    activePortal === "HEAD_DEPARTMENT"
      ? {
          name: "PGS.TS. Lê Thị Hồng Nhung",
          email: "lthnhung@ctump.edu.vn",
          role: "Trưởng Bộ môn Nội",
        }
      : activePortal === "TRAINING_DEPARTMENT"
      ? {
          name: "ThS. Nguyễn Thị Thanh Thảo",
          email: "phongdaotao@ctump.edu.vn",
          role: "Phòng Đào tạo Đại học",
        }
      : activePortal === "ADMIN"
      ? {
          name: "Quản trị viên Hệ thống",
          email: "admin-kttx@ctump.edu.vn",
          role: "Quản trị hệ thống",
        }
      : {
          name: "TS. Trần Minh Quân",
          email: "tmquan@ctump.edu.vn",
          role: "Giảng viên – Bộ môn Nội",
        };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
      <div className="border-b border-ctump-900/10 bg-gradient-to-r from-ctump-950 via-ctump-900 to-ctump-800 px-4 py-2 text-xs text-sky-100">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-200 ring-1 ring-amber-300/30">
              <Info className="h-3 w-3" />
              Giai đoạn 1 – Giao diện mẫu
            </span>
            <span className="text-sky-100/90">
              Chưa kết nối Google OAuth / Google Sheets / Google Drive thật (tích hợp ở Giai đoạn 2–3).
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] text-sky-200">
              <Sparkles className="h-3 w-3" />
              Vai trò:
            </span>
            {ROLE_PORTAL_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activePortal === item.role;
              return (
                <Link
                  key={item.role}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all",
                    isActive
                      ? "bg-white text-ctump-900 shadow-xs"
                      : "bg-white/10 text-white hover:bg-white/20"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-1">
        <aside className="hidden w-72 shrink-0 flex-col border-r border-slate-200/90 bg-white lg:flex">
          <div className="border-b border-slate-100 px-5 py-4">
            <Link href="/dashboard">
              <CtumpBrand compact />
            </Link>
          </div>

          <nav className="flex-1 space-y-1 p-3.5">
            <p className="px-3 pb-2 pt-1 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Danh mục nghiệp vụ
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
                    "group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    isActive
                      ? "bg-gradient-to-r from-ctump-50 to-sky-50/70 text-ctump-900 shadow-2xs ring-1 ring-ctump-200/80"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  )}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                        isActive
                          ? "bg-ctump-800 text-white shadow-xs"
                          : "bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-ctump-700"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white shadow-2xs">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-100 p-4">
            <div className="rounded-xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-ctump-50/40 p-3.5">
              <p className="truncate text-sm font-bold text-slate-900">
                {currentActor.name}
              </p>
              <p className="truncate text-xs text-slate-500">
                {currentActor.email}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-ctump-800 px-2 py-0.5 text-[11px] font-semibold text-white">
                {currentActor.role}
              </span>
            </div>
            <Link
              href="/login"
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              Màn hình Đăng nhập (@ctump.edu.vn)
            </Link>
          </div>
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-50 flex w-72 flex-col bg-white shadow-2xl">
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
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-ctump-700" />
                        {item.label}
                      </span>
                      {item.badge ? (
                        <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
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

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                  aria-label="Mở menu điều hướng"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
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
                  className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-ctump-800 cursor-pointer"
                  title="Thông báo hệ thống"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                </button>
                {headerActions}
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>

          <footer className="border-t border-slate-200/80 bg-white px-6 py-4 text-center text-xs text-slate-500">
            <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/ctump-logo.png"
                alt="CTUMP"
                className="h-5 w-5 rounded-full object-contain"
              />
              <span>
                <strong>CTUMP – Hệ thống Quản lý Thanh toán Chấm KTTX và TH</strong> • Trường Đại học Y Dược Cần Thơ
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
