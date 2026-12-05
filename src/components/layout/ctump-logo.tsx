import * as React from "react";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export function CtumpBrand({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ctump-800 text-white shadow-xs ring-2 ring-ctump-100">
        <GraduationCap className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold tracking-wider text-ctump-700 uppercase">
          Trường Đại học Y Dược Cần Thơ
        </p>
        <p
          className={cn(
            "truncate font-bold text-slate-900",
            compact ? "text-sm" : "text-base"
          )}
        >
          CTUMP – Quản lý Thanh toán KTTX
        </p>
      </div>
    </div>
  );
}
