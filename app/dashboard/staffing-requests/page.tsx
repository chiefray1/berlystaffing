"use client";
import { AdminCollectionPage, StatusPill } from "@/components/dashboard/admin-collection-page";

export default function Page() {
  return (
    <AdminCollectionPage
      title="Staffing Requests"
      description="Track client staffing requests from enquiry through placement and deployment."
      collection="staffing_requests"
      defaultValues={{ status: "request_received" }}
      statusOptions={[
        { value: "request_received", label: "Request received" },
        { value: "candidate_search", label: "Candidate search" },
        { value: "candidate_selected", label: "Candidate selected" },
        { value: "active_placement", label: "Active placement" },
        { value: "placement_completed", label: "Completed" },
      ]}
      columns={[
        { key: "reference", label: "Ref" },
        { key: "full_name", label: "Client", render: (v: unknown, r: Record<string, unknown>) => String(v || r.fullName || "—") },
        { key: "position_needed", label: "Position", render: (v: unknown, r: Record<string, unknown>) => String(v || r.position || "—") },
        { key: "phone", label: "Phone" },
        { key: "status", label: "Status", render: (v: unknown) => <StatusPill value={String(v || "request_received")} /> },
      ]}
      fields={[
        { key: "full_name", label: "Client name", required: true },
        { key: "company_name", label: "Organisation (if any)" },
        { key: "email", label: "Email", type: "email", required: true },
        { key: "phone", label: "Phone", type: "tel", required: true },
        { key: "location", label: "Location" },
        { key: "staffing_area", label: "Staffing area", type: "select", options: [
          { value: "Household support", label: "Household support" },
          { value: "Beauty and wellness", label: "Beauty and wellness" },
          { value: "Corporate and creative", label: "Corporate and creative" },
          { value: "Other", label: "Other" },
        ]},
        { key: "position_needed", label: "Position needed", required: true },
        { key: "quantity", label: "Number of staff", type: "number" },
        { key: "start_date", label: "Expected start date", type: "date" },
        { key: "budget_range", label: "Salary/budget range" },
        { key: "responsibilities", label: "Responsibilities / details", type: "textarea", wide: true },
        { key: "status", label: "Status", type: "select", options: [
          { value: "request_received", label: "Request received" },
          { value: "requirements_review", label: "Requirements review" },
          { value: "candidate_search", label: "Candidate search" },
          { value: "candidates_shortlisted", label: "Candidates shortlisted" },
          { value: "profiles_submitted", label: "Profiles submitted to client" },
          { value: "candidate_selected", label: "Candidate selected" },
          { value: "placement_confirmed", label: "Placement confirmed" },
          { value: "deployment", label: "Deployment" },
          { value: "active_placement", label: "Active placement" },
          { value: "placement_completed", label: "Placement completed" },
          { value: "cancelled", label: "Cancelled" },
        ]},
      ]}
    />
  );
}
