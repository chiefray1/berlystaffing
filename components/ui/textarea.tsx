import * as React from "react";
import { cn } from "@/lib/utils";
export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (
  <textarea className={cn("flex min-h-[120px] w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-3 text-sm text-foreground placeholder:text-[#9aa5a2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-[#9fc0b8] disabled:cursor-not-allowed disabled:opacity-50", className)} ref={ref} {...props} />
));
Textarea.displayName = "Textarea";
export { Textarea };
