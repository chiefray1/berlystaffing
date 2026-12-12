"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Interviews"
      description="Schedule interviews, record feedback, and track outcomes."
      collection="interviews"
      defaultValues={{ status: "scheduled", interviewType: "in_person" }}
      statusOptions={[{value:"scheduled",label:"Scheduled"},{value:"completed",label:"Completed"},{value:"cancelled",label:"Cancelled"},{value:"no_show",label:"No show"}]}
      columns={[
        {key:"candidateName",label:"Candidate"},
        {key:"position",label:"Position"},
        {key:"interviewType",label:"Type"},
        {key:"scheduledAt",label:"Date/Time"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"scheduled")} />},
      ]}
      fields={[
        {key:"candidateName",label:"Candidate name",required:true},
        {key:"position",label:"Position",required:true},
        {key:"interviewType",label:"Interview type",type:"select",options:[{value:"phone",label:"Phone"},{value:"video",label:"Video"},{value:"in_person",label:"In person"},{value:"panel",label:"Panel"}]},
        {key:"scheduledAt",label:"Date & time",placeholder:"e.g. 2026-05-20 10:00"},
        {key:"location",label:"Location / meeting link"},
        {key:"interviewer",label:"Interviewer"},
        {key:"status",label:"Status",type:"select",options:[{value:"scheduled",label:"Scheduled"},{value:"completed",label:"Completed"},{value:"cancelled",label:"Cancelled"},{value:"no_show",label:"No show"}]},
        {key:"notes",label:"Notes / feedback",type:"textarea",wide:true},
      ]}
    />
  );
}
