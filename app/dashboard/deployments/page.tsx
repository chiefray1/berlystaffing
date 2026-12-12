"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Deployment Management"
      description="Track employee placements and deployments to client locations."
      collection="placements"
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
