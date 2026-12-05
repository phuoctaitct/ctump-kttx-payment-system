import * as React from "react";
import { Check, AlertCircle } from "lucide-react";
import { STATUS_META, WORKFLOW_STEPS } from "@/lib/workflow";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types/kttx";

export function WorkflowStepper({ status }: { status: RequestStatus }) {
  const currentStep = STATUS_META[status].stepIndex;
  const isTerminalNegative = status === "REJECTED" || status === "CANCELLED";
  const isReturned = status === "RETURNED_TO_LECTURER";

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
        {WORKFLOW_STEPS.map((step, idx) => {
          const isCompleted = !isTerminalNegative && currentStep > idx;
          const isCurrent = !isTerminalNegative && currentStep === idx;

          return (
            <React.Fragment key={step.key}>
              <div className="flex min-w-[110px] flex-1 flex-col items-center text-center">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                    isCompleted &&
                      "border-emerald-600 bg-emerald-600 text-white",
                    isCurrent &&
                      !isReturned &&
                      "border-ctump-800 bg-ctump-800 text-white",
                    isCurrent &&
                      isReturned &&
                      "border-orange-500 bg-orange-500 text-white",
                    !isCompleted &&
                      !isCurrent &&
                      "border-slate-300 bg-white text-slate-400"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : isCurrent && isReturned ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  className={cn(
                    "mt-1.5 text-xs leading-tight",
                    isCompleted || isCurrent
                      ? "font-medium text-slate-800"
                      : "text-slate-400"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {idx < WORKFLOW_STEPS.length - 1 ? (
                <div
                  className={cn(
                    "mb-5 h-0.5 flex-1 min-w-[20px]",
                    isCompleted ? "bg-emerald-500" : "bg-slate-200"
                  )}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
