import type { Metadata } from "next";
import { Suspense } from "react";
import { JobsPageClient } from "@/components/website/jobs-page-client";

export const metadata: Metadata = {
  title: "Jobs & Staffing Requests",
  description: "Request staff for your home or organisation, or apply for an open position with Beryl Technology Ltd.",
};

export const dynamic = "force-dynamic";

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="section-pad"><div className="container-shell text-[#667472]">Loading...</div></div>}>
      <JobsPageClient />
    </Suspense>
  );
}
