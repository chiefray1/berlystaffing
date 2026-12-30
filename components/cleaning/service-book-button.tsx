"use client";

import type { ReactNode } from "react";
import { CLEANING_SERVICE_EVENT } from "@/lib/content/cleaning";

export function ServiceBookButton({
  service,
  children,
  className,
}: {
  service: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href="#book"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(CLEANING_SERVICE_EVENT, { detail: service }));
      }}
      className={className}
    >
      {children}
    </a>
  );
}
