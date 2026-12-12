"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Employee Management"
      description="Manage employee records, employment details, and lifecycle status from onboarding to exit."
      collection="employees"
      defaultValues={{ status: "onboarding", salaryCurrency: "NGN" }}
      statusOptions={[{value:"onboarding",label:"Onboarding"},{value:"active",label:"Active"},{value:"probation",label:"Probation"},{value:"on_leave",label:"On leave"},{value:"exited",label:"Exited"}]}
      columns={[
        {key:"employeeCode",label:"Employee ID"},
        {key:"fullName",label:"Name"},
        {key:"jobTitle",label:"Job title"},
        {key:"department",label:"Department"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"active"} />},
      ]}
      fields={[
        {key:"employeeCode",label:"Employee ID",placeholder:"e.g. BTL-EMP-001"},
        {key:"fullName",label:"Full name",required:true},
        {key:"email",label:"Email",type:"email"},
        {key:"phone",label:"Phone",type:"tel"},
        {key:"jobTitle",label:"Job title"},
        {key:"department",label:"Department"},
        {key:"employmentType",label:"Employment type",type:"select",options:["Full-time","Part-time","Contract","Temporary","Permanent","Live-in","Live-out"].map(v=>({value:v,label:v}))},
        {key:"employmentCategory",label:"Category",type:"select",options:[{value:"Household Support",label:"Household Support"},{value:"Beauty & Wellness",label:"Beauty & Wellness"},{value:"Corporate & Professional",label:"Corporate & Professional"}]},
        {key:"hireDate",label:"Start date",type:"date"},
        {key:"salary",label:"Salary (NGN)",type:"number"},
        {key:"workLocation",label:"Work location / assigned client"},
        {key:"status",label:"Employment status",type:"select",options:[{value:"onboarding",label:"Onboarding"},{value:"active",label:"Active"},{value:"probation",label:"Probation"},{value:"confirmed",label:"Confirmed"},{value:"on_leave",label:"On leave"},{value:"suspended",label:"Suspended"},{value:"resigned",label:"Resigned"},{value:"terminated",label:"Terminated"},{value:"retired",label:"Retired"},{value:"exited",label:"Exited"}]},
        {key:"notes",label:"Notes",type:"textarea",wide:true},
      ]}
    />
  );
}
