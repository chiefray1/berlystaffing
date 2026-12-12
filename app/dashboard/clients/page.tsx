"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Clients"
      description="Manage household and corporate client relationships, contacts, and account status."
      collection="clients"
      defaultValues={{ status: "new_enquiry", clientType: "household" }}
      statusOptions={[{value:"new_enquiry",label:"New enquiry"},{value:"contacted",label:"Contacted"},{value:"active",label:"Active client"},{value:"inactive",label:"Inactive"}]}
      columns={[
        {key:"name",label:"Client name"},
        {key:"clientType",label:"Type"},
        {key:"phone",label:"Phone"},
        {key:"email",label:"Email"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"new_enquiry"} />},
      ]}
      fields={[
        {key:"name",label:"Client / organisation name",required:true},
        {key:"clientType",label:"Client type",type:"select",options:[{value:"household",label:"Household"},{value:"corporate",label:"Corporate organisation"},{value:"beauty_business",label:"Beauty business"},{value:"hospitality",label:"Hotel / hospitality"},{value:"other",label:"Other"}]},
        {key:"contactPerson",label:"Contact person"},
        {key:"email",label:"Email",type:"email"},
        {key:"phone",label:"Phone",type:"tel"},
        {key:"location",label:"Location"},
        {key:"address",label:"Address",wide:true},
        {key:"status",label:"Status",type:"select",options:[{value:"new_enquiry",label:"New enquiry"},{value:"contacted",label:"Contacted"},{value:"consultation",label:"Consultation"},{value:"requirements_confirmed",label:"Requirements confirmed"},{value:"proposal_sent",label:"Proposal sent"},{value:"negotiation",label:"Negotiation"},{value:"active",label:"Active client"},{value:"inactive",label:"Inactive"}]},
        {key:"notes",label:"Notes",type:"textarea",wide:true},
      ]}
    />
  );
}
