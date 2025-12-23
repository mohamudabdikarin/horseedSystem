import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[14px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default: "bg-primary text-white shadow-[0_2px_8px_rgba(39,76,119,0.25)] hover:bg-primary-700 hover:shadow-[0_4px_12px_rgba(39,76,119,0.35)]",
        destructive: "bg-red-500 text-white shadow-md hover:bg-red-600",
        outline: "border border-neutral-200 text-[#1F2937] bg-white hover:bg-neutral-50 hover:border-neutral-300",
        secondary: "bg-secondary text-white shadow-md hover:bg-secondary-700",
        ghost: "text-[#6B7280] hover:bg-neutral-100 hover:text-[#1F2937]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2.5",
        sm: "h-8 px-3 py-1.5 text-[13px] rounded-lg",
        lg: "h-11 px-6 py-3 text-[15px]",
        icon: "h-9 w-9 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(({ className, variant, size, ...props }, ref) => {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  );
});
Button.displayName = "Button";

export { Button, buttonVariants };
