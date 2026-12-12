"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Candidates"
      description="Maintain a central database of candidates, their profiles, skills, and recruitment progress."
      collection="candidates"
      defaultValues={{ status: "active" }}
      statusOptions={[{value:"active",label:"Active"},{value:"shortlisted",label:"Shortlisted"},{value:"hired",label:"Hired"},{value:"inactive",label:"Inactive"}]}
      columns={[
        {key:"fullName",label:"Name"},
        {key:"email",label:"Email"},
        {key:"phone",label:"Phone"},
        {key:"preferredRoles",label:"Preferred role"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"active"} />},
      ]}
      fields={[
        {key:"fullName",label:"Full name",required:true},
        {key:"email",label:"Email",type:"email"},
        {key:"phone",label:"Phone",type:"tel"},
        {key:"location",label:"Location"},
        {key:"preferredRoles",label:"Preferred roles"},
        {key:"skills",label:"Skills / qualifications",type:"textarea",wide:true},
        {key:"experienceSummary",label:"Experience summary",type:"textarea",wide:true},
        {key:"expectedSalary",label:"Expected salary (NGN)"},
        {key:"availability",label:"Availability"},
        {key:"source",label:"Source"},
        {key:"status",label:"Status",type:"select",options:[{value:"active",label:"Active"},{value:"shortlisted",label:"Shortlisted"},{value:"hired",label:"Hired"},{value:"inactive",label:"Inactive"}]},
        {key:"notes",label:"Internal notes",type:"textarea",wide:true},
      ]}
    />
  );
}
