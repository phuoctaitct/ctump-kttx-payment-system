import * as React from "react";
import { cn } from "@/lib/utils";

export function CtumpBrand({
  compact = false,
  inverted = false,
  className,
}: {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-sm",
          compact ? "h-10 w-10 ring-2 ring-ctump-100" : "h-12 w-12 ring-2 ring-white/30"
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/ctump-logo.png"
          alt="Logo Trường Đại học Y Dược Cần Thơ"
          className="h-full w-full rounded-full object-contain"
        />
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            "truncate text-[10px] font-bold tracking-wider uppercase",
            inverted ? "text-sky-200" : "text-ctump-700"
          )}
        >
          Trường Đại học Y Dược Cần Thơ
        </p>
        <p
          className={cn(
            "truncate font-bold tracking-tight",
            compact ? "text-[13px]" : "text-base",
            inverted ? "text-white" : "text-slate-900"
          )}
        >
          Thanh toán Chấm KTTX &amp; TH
        </p>
      </div>
    </div>
  );
}
