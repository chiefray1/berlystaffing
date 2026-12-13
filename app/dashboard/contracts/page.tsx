"use client";
import Link from "next/link";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage title="Contracts" description="Manage employment and client contract records. Open a record to print or save an agreement as PDF." collection="employee_contracts" defaultValues={{ status: "draft" }}
      statusOptions={[{value:"draft",label:"Draft"},{value:"sent",label:"Sent"},{value:"signed",label:"Signed"},{value:"active",label:"Active"},{value:"expired",label:"Expired"}]}
      columns={[
        {key:"employeeName",label:"Employee / Party"},
        {key:"contractType",label:"Type", render:(v: unknown, r: Record<string, unknown>)=> <Link href={`/dashboard/contracts/${String(r.id)}`} className="font-medium text-[#2f5d57] hover:underline">{String(v || "Contract")}</Link>},
        {key:"startDate",label:"Start"},{key:"endDate",label:"End"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"draft"} />},
      ]}
      fields={[{key:"employeeName",label:"Employee / client name",required:true},{key:"contractType",label:"Contract type",type:"select",options:["Employment contract","Offer letter","Client service agreement","NDA","Other"].map(v=>({value:v,label:v}))},{key:"startDate",label:"Start date",type:"date"},{key:"endDate",label:"End date",type:"date"},{key:"salary",label:"Salary / value (NGN)",type:"number"},{key:"status",label:"Status",type:"select",options:[{value:"draft",label:"Draft"},{value:"sent",label:"Sent"},{value:"signed",label:"Signed"},{value:"active",label:"Active"},{value:"expired",label:"Expired"}]},{key:"notes",label:"Terms / notes",type:"textarea",wide:true}]} />
  );
}
