"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Attendance & Leave"
      description="Record attendance and manage leave requests and approvals."
      collection="leave_requests"
      defaultValues={{ status: "pending" }}
      statusOptions={[{value:"pending",label:"Pending"},{value:"approved",label:"Approved"},{value:"rejected",label:"Rejected"},{value:"cancelled",label:"Cancelled"}]}
      columns={[
        {key:"employeeName",label:"Employee"},{key:"leaveType",label:"Leave type"},{key:"startDate",label:"Start"},{key:"endDate",label:"End"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"pending"} />},
      ]}
      fields={[
        {key:"employeeName",label:"Employee name",required:true},
        {key:"leaveType",label:"Leave type",type:"select",options:["Annual leave","Sick leave","Casual leave","Maternity leave","Paternity leave","Unpaid leave","Other"].map(v=>({value:v,label:v}))},
        {key:"startDate",label:"Start date",type:"date",required:true},
        {key:"endDate",label:"End date",type:"date",required:true},
        {key:"reason",label:"Reason",type:"textarea",wide:true},
        {key:"status",label:"Status",type:"select",options:[{value:"pending",label:"Pending"},{value:"approved",label:"Approved"},{value:"rejected",label:"Rejected"},{value:"cancelled",label:"Cancelled"}]},
        {key:"reviewNote",label:"Manager/HR note",type:"textarea",wide:true},
      ]}
    />
  );
}
