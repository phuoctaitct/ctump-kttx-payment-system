import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ctump-700 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-b from-ctump-700 to-ctump-800 text-white shadow-sm shadow-ctump-900/20 hover:from-ctump-800 hover:to-ctump-900 hover:shadow-md",
        secondary:
          "bg-ctump-50 text-ctump-800 border border-ctump-200/80 shadow-2xs hover:bg-ctump-100 hover:border-ctump-300",
        outline:
          "border border-slate-300 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900",
        ghost:
          "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        success:
          "bg-gradient-to-b from-emerald-600 to-emerald-700 text-white shadow-sm shadow-emerald-900/15 hover:from-emerald-700 hover:to-emerald-800",
        warning:
          "bg-gradient-to-b from-amber-500 to-amber-600 text-white shadow-sm shadow-amber-900/15 hover:from-amber-600 hover:to-amber-700",
        destructive:
          "bg-gradient-to-b from-rose-600 to-rose-700 text-white shadow-sm shadow-rose-900/15 hover:from-rose-700 hover:to-rose-800",
      },
      size: {
        sm: "h-8.5 px-3 text-xs rounded-lg",
        md: "h-10 px-4 text-sm",
        lg: "h-11.5 px-5 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";
