"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage title="Tasks & Activities" description="Assign and track operational tasks across recruitment, HR, and client servicing." collection="tasks" defaultValues={{ status: "pending", priority: "medium" }}
      statusOptions={[{value:"pending",label:"Pending"},{value:"in_progress",label:"In progress"},{value:"completed",label:"Completed"},{value:"overdue",label:"Overdue"}]}
      columns={[{key:"title",label:"Task"},{key:"assignedTo",label:"Assigned to"},{key:"dueDate",label:"Due date"},{key:"priority",label:"Priority"},{key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"pending")} />}]}
      fields={[{key:"title",label:"Task title",required:true},{key:"description",label:"Description",type:"textarea",wide:true},{key:"assignedTo",label:"Assigned to"},{key:"relatedTo",label:"Related to (candidate/client/employee)"},{key:"priority",label:"Priority",type:"select",options:[{value:"low",label:"Low"},{value:"medium",label:"Medium"},{value:"high",label:"High"},{value:"urgent",label:"Urgent"}]},{key:"dueDate",label:"Due date",type:"date"},{key:"status",label:"Status",type:"select",options:[{value:"pending",label:"Pending"},{value:"in_progress",label:"In progress"},{value:"completed",label:"Completed"},{value:"overdue",label:"Overdue"},{value:"cancelled",label:"Cancelled"}]}]} />
  );
}
