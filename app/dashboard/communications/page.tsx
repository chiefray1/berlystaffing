"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage title="Communications" description="Log communications with candidates, clients, and employees. Email/WhatsApp delivery connects when providers are configured." collection="communications" defaultValues={{ status: "logged", channel: "email" }}
      statusOptions={[{value:"logged",label:"Logged"},{value:"sent",label:"Sent"},{value:"scheduled",label:"Scheduled"}]}
      columns={[{key:"recipient",label:"Recipient"},{key:"channel",label:"Channel"},{key:"subject",label:"Subject"},{key:"date",label:"Date"},{key:"status",label:"Status", render:(v: unknown)=> <StatusPill value={v||"logged"} />}]}
      fields={[{key:"recipient",label:"Recipient name/email",required:true},{key:"channel",label:"Channel",type:"select",options:[{value:"email",label:"Email"},{value:"whatsapp",label:"WhatsApp"},{value:"phone",label:"Phone"},{value:"in_app",label:"In-app"},{value:"other",label:"Other"}]},{key:"subject",label:"Subject",required:true},{key:"date",label:"Date",type:"date"},{key:"message",label:"Message / notes",type:"textarea",wide:true},{key:"status",label:"Status",type:"select",options:[{value:"logged",label:"Logged"},{value:"sent",label:"Sent"},{value:"scheduled",label:"Scheduled"},{value:"failed",label:"Failed"}]}]} />
  );
}
