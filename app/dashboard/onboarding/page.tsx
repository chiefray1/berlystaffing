"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Employee Onboarding"
      description="Track onboarding tasks and checklist completion for newly hired employees."
      collection="onboarding_tasks"
      defaultValues={{ status: "pending" }}
      statusOptions={[{value:"pending",label:"Pending"},{value:"in_progress",label:"In progress"},{value:"completed",label:"Completed"},{value:"overdue",label:"Overdue"}]}
      columns={[
        {key:"employeeName",label:"Employee"},
        {key:"task",label:"Onboarding task"},
        {key:"assignee",label:"Assigned to"},
        {key:"dueDate",label:"Due date"},
        {key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"pending")} />},
      ]}
      fields={[
        {key:"employeeName",label:"Employee name",required:true},
        {key:"task",label:"Task",required:true,placeholder:"e.g. Collect ID documents"},
        {key:"assignee",label:"Assigned to"},
        {key:"dueDate",label:"Due date",type:"date"},
        {key:"status",label:"Status",type:"select",options:[{value:"pending",label:"Pending"},{value:"in_progress",label:"In progress"},{value:"completed",label:"Completed"},{value:"overdue",label:"Overdue"}]},
        {key:"notes",label:"Notes",type:"textarea",wide:true},
      ]}
    />
  );
}
