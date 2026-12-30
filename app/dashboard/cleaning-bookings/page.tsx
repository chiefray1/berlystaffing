"use client";

import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";
import {
  CLEANING_SERVICE_VALUES,
  PROPERTY_TYPES,
  cleaningServiceLabel,
} from "@/lib/content/cleaning";

const statusOptions = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "scheduled", label: "Scheduled" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function Page() {
  return (
    <AdminCollectionPage
      title="Cleaning Bookings"
      description="Booking requests submitted through the Beryl Cleaning & Fumigation website. Call or WhatsApp each client to confirm scope, price and schedule, then keep the status up to date."
      collection="cleaning_bookings"
      defaultValues={{ status: "new" }}
      statusOptions={statusOptions}
      columns={[
        { key: "reference", label: "Ref" },
        { key: "fullName", label: "Name" },
        {
          key: "service",
          label: "Service",
          render: (v: unknown) => cleaningServiceLabel(String(v || "")),
        },
        { key: "propertyLocation", label: "Location" },
        { key: "phone", label: "Phone" },
        { key: "preferredDate", label: "Preferred date" },
        { key: "status", label: "Status", render: (v: unknown) => <StatusPill value={String(v || "new")} /> },
        {
          key: "createdAt",
          label: "Received",
          render: (_v: unknown, r: Record<string, unknown>) =>
            String(r.createdAt || r.created_at || "").slice(0, 10) || "—",
        },
      ]}
      fields={[
        { key: "fullName", label: "Full name", required: true },
        { key: "phone", label: "Phone", type: "tel", required: true },
        { key: "email", label: "Email", type: "email", required: true },
        {
          key: "service",
          label: "Service required",
          type: "select",
          required: true,
          options: CLEANING_SERVICE_VALUES.map((value) => ({
            value,
            label: cleaningServiceLabel(value),
          })),
        },
        { key: "propertyLocation", label: "Property location", required: true },
        {
          key: "propertyType",
          label: "Property type",
          type: "select",
          required: true,
          options: PROPERTY_TYPES.map((value) => ({ value, label: value })),
        },
        { key: "bedrooms", label: "Bedrooms", type: "number" },
        { key: "bathrooms", label: "Bathrooms", type: "number" },
        { key: "preferredDate", label: "Preferred service date", type: "date" },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: statusOptions,
        },
        { key: "instructions", label: "Additional instructions", type: "textarea", wide: true },
        { key: "notes", label: "Internal notes", type: "textarea", wide: true },
      ]}
    />
  );
}
