import * as React from "react";
import { STATUS_META } from "@/lib/workflow";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types/kttx";

export function StatusBadge({
  status,
  short = false,
  className,
}: {
  status: RequestStatus;
  short?: boolean;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {short ? meta.shortLabel : meta.label}
    </span>
  );
}
