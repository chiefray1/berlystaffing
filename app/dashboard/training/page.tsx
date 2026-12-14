"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
export default function Page() {
  return (
    <AdminCollectionPage
      title="Training & Development"
      description="Plan, track, and record employee training, certifications, and professional development."
      collection="employee_training"
      defaultValues={{ status: "planned" }}
      statusOptions={[
        { value: "planned", label: "Planned" },
        { value: "in_progress", label: "In progress" },
        { value: "completed", label: "Completed" },
        { value: "cancelled", label: "Cancelled" },
      ]}
      columns={[
        { key: "employeeName", label: "Employee" },
        { key: "title", label: "Training" },
        { key: "provider", label: "Provider" },
        { key: "startDate", label: "Start date" },
        { key: "endDate", label: "End date" },
        { key: "status", label: "Status", render: (v: unknown) => <StatusPill value={String(v || "planned")} /> },
      ]}
      fields={[
        { key: "employeeName", label: "Employee name", required: true },
        { key: "title", label: "Training title", required: true, placeholder: "e.g. First aid and child safety" },
        { key: "provider", label: "Provider / institution" },
        { key: "startDate", label: "Start date", type: "date" },
        { key: "endDate", label: "End date", type: "date" },
        { key: "certificateUrl", label: "Certificate URL", placeholder: "Link to the stored certificate" },
        { key: "status", label: "Status", type: "select", options: [
          { value: "planned", label: "Planned" },
          { value: "in_progress", label: "In progress" },
          { value: "completed", label: "Completed" },
          { value: "cancelled", label: "Cancelled" },
        ] },
        { key: "notes", label: "Notes", type: "textarea", wide: true },
      ]}
    />
  );
}
