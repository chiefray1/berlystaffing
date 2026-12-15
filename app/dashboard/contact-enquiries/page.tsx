"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";

export default function Page() {
  return (
    <AdminCollectionPage
      title="Contact Enquiries"
      description="Messages sent through the public Contact page. Review each enquiry, record follow-up notes, and keep the status up to date."
      collection="contact_enquiries"
      defaultValues={{ status: "new" }}
      statusOptions={[
        { value: "new", label: "New" },
        { value: "in_progress", label: "In progress" },
        { value: "responded", label: "Responded" },
        { value: "closed", label: "Closed" },
      ]}
      columns={[
        { key: "reference", label: "Ref" },
        { key: "name", label: "Name" },
        { key: "subject", label: "Subject" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "status", label: "Status", render: (v: unknown) => <StatusPill value={String(v || "new")} /> },
        {
          key: "created_at",
          label: "Received",
          render: (_v: unknown, r: Record<string, unknown>) =>
            String(r.createdAt || r.created_at || "").slice(0, 10) || "—",
        },
      ]}
      fields={[
        { key: "name", label: "Name", required: true },
        { key: "email", label: "Email", type: "email", required: true },
        { key: "phone", label: "Phone", type: "tel" },
        { key: "subject", label: "Subject" },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: [
            { value: "new", label: "New" },
            { value: "in_progress", label: "In progress" },
            { value: "responded", label: "Responded" },
            { value: "closed", label: "Closed" },
          ],
        },
        { key: "message", label: "Message", type: "textarea", wide: true },
        { key: "notes", label: "Internal notes", type: "textarea", wide: true },
      ]}
    />
  );
}
