import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary/10 text-primary border-primary/20",
        secondary: "border-transparent bg-secondary/10 text-secondary-700 border-secondary/20",
        success: "border-transparent bg-emerald-50 text-emerald-700 border-emerald-100",
        destructive: "border-transparent bg-red-50 text-red-600 border-red-100",
        warning: "border-transparent bg-amber-50 text-amber-700 border-amber-100",
        outline: "text-[#6B7280] border-neutral-200 bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
