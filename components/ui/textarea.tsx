import * as React from "react";
import { cn } from "@/lib/utils";
export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea className={cn("flex min-h-[120px] w-full rounded-md border border-[#d8dfe7] bg-[#fdfeff] px-4 py-3 text-sm text-[#0a1628] shadow-sm placeholder:text-[#556175] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5273b5] focus-visible:border-[#5273b5] disabled:cursor-not-allowed disabled:opacity-50", className)} ref={ref} {...props} />
));
Textarea.displayName = "Textarea";
export { Textarea };
