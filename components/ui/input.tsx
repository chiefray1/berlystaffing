import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-md border border-[#d8dfe7] bg-[#fdfeff] px-4 py-2 text-sm text-[#0a1628] shadow-sm transition-colors placeholder:text-[#556175] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5273b5] focus-visible:border-[#5273b5] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
