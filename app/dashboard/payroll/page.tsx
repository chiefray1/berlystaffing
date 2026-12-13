"use client";
import Link from "next/link";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage title="Payroll & Compensation" description="Manage salary records, compensation, and payroll periods. Open a record to print or save a payslip as PDF. No automatic bank payments unless an authorised integration is configured." collection="payroll_records" defaultValues={{ status: "draft", currency: "NGN" }}
      statusOptions={[{value:"draft",label:"Draft"},{value:"approved",label:"Approved"},{value:"paid",label:"Paid"}]}
      columns={[
        {key:"employeeName",label:"Employee"},
        {key:"period",label:"Period", render:(v: unknown, r: Record<string, unknown>)=> <Link href={`/dashboard/payroll/${String(r.id)}`} className="font-medium text-[#2f5d57] hover:underline">{String(v || "Payslip")}</Link>},
        {key:"grossPay",label:"Gross (NGN)"},
        {key:"netPay",label:"Net (NGN)"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"draft")} />},
      ]}
      fields={[{key:"employeeName",label:"Employee name",required:true},{key:"period",label:"Payroll period",placeholder:"e.g. May 2026",required:true},{key:"grossPay",label:"Gross pay (NGN)",type:"number"},{key:"deductions",label:"Deductions (NGN)",type:"number"},{key:"netPay",label:"Net pay (NGN)",type:"number"},{key:"currency",label:"Currency",placeholder:"NGN"},{key:"status",label:"Status",type:"select",options:[{value:"draft",label:"Draft"},{value:"approved",label:"Approved"},{value:"paid",label:"Paid"}]},{key:"notes",label:"Notes",type:"textarea",wide:true}]} />
  );
}
