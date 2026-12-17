"use client";
import Link from "next/link";
import { Send } from "lucide-react";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Clients"
      description="Manage household and corporate client relationships, contacts, and account status."
      collection="clients"
      actions={
        <Link
          href="/dashboard/deployment-letters?audience=client"
          className="inline-flex items-center gap-2 rounded-full border border-[#d6d0c8] bg-white px-4 py-2 text-sm font-medium text-[#3f5f59] hover:bg-[#f8f6f2]"
        >
          <Send className="h-4 w-4" /> Send engagement pack
        </Link>
      }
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
