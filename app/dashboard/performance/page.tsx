"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Performance Management"
      description="Track performance reviews, goals, and feedback for employees."
      collection="performance_reviews"
      defaultValues={{ status: "draft" }}
      statusOptions={[{value:"draft",label:"Draft"},{value:"submitted",label:"Submitted"},{value:"completed",label:"Completed"}]}
      columns={[
        {key:"employeeName",label:"Employee"},{key:"period",label:"Period"},{key:"reviewDate",label:"Review date"},{key:"overallScore",label:"Score"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"draft")} />},
      ]}
      fields={[
        {key:"employeeName",label:"Employee name",required:true},
        {key:"reviewer",label:"Reviewer"},
        {key:"period",label:"Period",placeholder:"e.g. Q2 2026"},
        {key:"reviewDate",label:"Review date",type:"date"},
        {key:"overallScore",label:"Overall score (1-5)",type:"number"},
        {key:"strengths",label:"Strengths",type:"textarea",wide:true},
        {key:"improvements",label:"Areas for improvement",type:"textarea",wide:true},
        {key:"goals",label:"Goals / next steps",type:"textarea",wide:true},
        {key:"status",label:"Status",type:"select",options:[{value:"draft",label:"Draft"},{value:"submitted",label:"Submitted"},{value:"reviewed",label:"Reviewed"},{value:"completed",label:"Completed"}]},
      ]}
    />
  );
}
