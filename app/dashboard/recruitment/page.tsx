"use client";
import Link from "next/link";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Recruitment (ATS)"
      description="Track and manage job applications through the recruitment pipeline from new application to hire."
      collection="job_applications"
      defaultValues={{ status: "new_application" }}
      statusOptions={[{value:"new_application",label:"New application"},{value:"under_review",label:"Under review"},{value:"shortlisted",label:"Shortlisted"},{value:"interview_scheduled",label:"Interview scheduled"},{value:"selected",label:"Selected"},{value:"hired",label:"Hired"},{value:"rejected",label:"Rejected"}]}
      columns={[
        {key:"reference",label:"Ref", render:(v: unknown, r: Record<string, unknown>)=> <Link href={`/dashboard/recruitment/${String(r.id)}`} className="font-medium text-[#2f5d57] hover:underline">{String(v || "Open")}</Link>},
        {key:"full_name",label:"Candidate", render:(v: unknown,r: Record<string, unknown>)=> String(v || r.fullName || "—")},
        {key:"position",label:"Position", render:(v: unknown,r: Record<string, unknown>)=> String(v || r.position_needed || "—")},
        {key:"email",label:"Email"},
        {key:"phone",label:"Phone"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"new_application")} />},
      ]}
      fields={[
        {key:"full_name",label:"Full name",required:true},
        {key:"email",label:"Email",type:"email",required:true},
        {key:"phone",label:"Phone",type:"tel",required:true},
        {key:"position",label:"Position applied for",required:true},
        {key:"experience_summary",label:"Experience summary",type:"textarea",wide:true},
        {key:"status",label:"Pipeline status",type:"select",options:[{value:"new_application",label:"New application"},{value:"initial_screening",label:"Initial screening"},{value:"under_review",label:"Under review"},{value:"shortlisted",label:"Shortlisted"},{value:"interview_scheduled",label:"Interview scheduled"},{value:"interview_completed",label:"Interview completed"},{value:"assessment",label:"Assessment"},{value:"reference_verification",label:"Reference verification"},{value:"selected",label:"Selected"},{value:"offer_sent",label:"Offer sent"},{value:"offer_accepted",label:"Offer accepted"},{value:"hired",label:"Hired"},{value:"rejected",label:"Rejected"},{value:"withdrawn",label:"Withdrawn"}]},
        {key:"notes",label:"Internal notes",type:"textarea",wide:true},
      ]}
    />
  );
}
