"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Employee Documents"
      description="Track employee and business documents, verification, and expiry dates. Secure file uploads connect to Supabase Storage when configured."
      collection="employee_documents"
      defaultValues={{ status: "pending_verification" }}
      statusOptions={[{value:"pending_verification",label:"Pending verification"},{value:"verified",label:"Verified"},{value:"expired",label:"Expired"}]}
      columns={[
        {key:"employeeName",label:"Employee / Owner"},
        {key:"name",label:"Document"},
        {key:"category",label:"Category"},
        {key:"expiresAt",label:"Expiry"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"pending_verification"} />},
      ]}
      fields={[
        {key:"employeeName",label:"Employee / owner name",required:true},
        {key:"name",label:"Document name",required:true},
        {key:"category",label:"Category",type:"select",options:["Employment contract","Offer letter","CV","ID document","Certificate","Training document","Performance report","Disciplinary record","Resignation letter","Termination letter","Other"].map(v=>({value:v,label:v}))},
        {key:"fileUrl",label:"File URL / storage path",placeholder:"Supabase Storage path when configured"},
        {key:"expiresAt",label:"Expiry date",type:"date"},
        {key:"status",label:"Status",type:"select",options:[{value:"pending_verification",label:"Pending verification"},{value:"verified",label:"Verified"},{value:"expired",label:"Expired"},{value:"rejected",label:"Rejected"}]},
        {key:"notes",label:"Notes",type:"textarea",wide:true},
      ]}
    />
  );
}
