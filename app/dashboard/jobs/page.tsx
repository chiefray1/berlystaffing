"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Job Management"
      description="Create, publish, and manage vacancies. Published jobs can be surfaced on the public careers page."
      collection="job_positions"
      defaultValues={{ status: "draft", employmentType: "Full-time", location: "Nigeria", vacancies: 1 }}
      statusOptions={[{value:"draft",label:"Draft"},{value:"published",label:"Published"},{value:"paused",label:"Paused"},{value:"closed",label:"Closed"},{value:"archived",label:"Archived"}]}
      columns={[
        {key:"title",label:"Job title"},
        {key:"category",label:"Category"},
        {key:"employmentType",label:"Type"},
        {key:"location",label:"Location"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"draft")} />},
      ]}
      fields={[
        {key:"title",label:"Job title",required:true,placeholder:"e.g. House Supervisor"},
        {key:"category",label:"Category",type:"select",options:[{value:"Household Support",label:"Household Support"},{value:"Beauty & Wellness",label:"Beauty & Wellness"},{value:"Corporate & Professional",label:"Corporate & Professional"},{value:"Other",label:"Other"}]},
        {key:"department",label:"Department",placeholder:"e.g. Domestic Services"},
        {key:"employmentType",label:"Employment type",type:"select",options:["Full-time","Part-time","Contract","Temporary","Permanent","Live-in","Live-out"].map(v=>({value:v,label:v}))},
        {key:"location",label:"Location",placeholder:"e.g. Lagos"},
        {key:"vacancies",label:"Number of vacancies",type:"number"},
        {key:"deadline",label:"Application deadline",type:"date"},
        {key:"summary",label:"Short summary",type:"textarea",wide:true},
        {key:"description",label:"Full description",type:"textarea",wide:true},
        {key:"status",label:"Status",type:"select",options:[{value:"draft",label:"Draft"},{value:"published",label:"Published"},{value:"paused",label:"Paused"},{value:"closed",label:"Closed"},{value:"archived",label:"Archived"}]},
      ]}
    />
  );
}
