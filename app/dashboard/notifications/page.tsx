"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage title="Notifications" description="View and manage in-app notifications and reminders." collection="notifications" defaultValues={{ status: "unread" }}
      statusOptions={[{value:"unread",label:"Unread"},{value:"read",label:"Read"}]}
      columns={[{key:"title",label:"Title"},{key:"message",label:"Message"},{key:"type",label:"Type"},{key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={String(v||"unread")} />}]}
      fields={[{key:"title",label:"Title",required:true},{key:"message",label:"Message",type:"textarea",wide:true},{key:"type",label:"Type",placeholder:"e.g. application, interview, leave"},{key:"link",label:"Link (optional)"},{key:"status",label:"Status",type:"select",options:[{value:"unread",label:"Unread"},{value:"read",label:"Read"}]}]} />
  );
}
