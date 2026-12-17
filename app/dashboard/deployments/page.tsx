"use client";
import Link from "next/link";
import { Send } from "lucide-react";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Deployment Management"
      description="Track employee placements and deployments to client locations."
      collection="placements"
      actions={
        <Link
          href="/dashboard/deployment-letters?audience=staff"
          className="inline-flex items-center gap-2 rounded-full border border-[#d6d0c8] bg-white px-4 py-2 text-sm font-medium text-[#3f5f59] hover:bg-[#f8f6f2]"
        >
          <Send className="h-4 w-4" /> Send deployment letter
        </Link>
      }
      defaultValues={{ status: "active_placement" }}
      statusOptions={[{value:"active_placement",label:"Active"},{value:"completed",label:"Completed"},{value:"cancelled",label:"Cancelled"}]}
      columns={[
        {key:"employeeName",label:"Employee"},{key:"clientName",label:"Client"},{key:"position",label:"Position"},{key:"startDate",label:"Start"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"active_placement"} />},
      ]}
      fields={[
        {key:"employeeName",label:"Employee name",required:true},
        {key:"clientName",label:"Client / organisation",required:true},
        {key:"position",label:"Position",required:true},
        {key:"workLocation",label:"Work location"},
        {key:"startDate",label:"Start date",type:"date"},
        {key:"endDate",label:"End date",type:"date"},
        {key:"status",label:"Status",type:"select",options:[{value:"selected",label:"Selected"},{value:"placement_confirmed",label:"Placement confirmed"},{value:"deployment",label:"Deployment"},{value:"active_placement",label:"Active placement"},{value:"completed",label:"Completed"},{value:"cancelled",label:"Cancelled"}]},
        {key:"notes",label:"Notes",type:"textarea",wide:true},
      ]}
    />
  );
}
