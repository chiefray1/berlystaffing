/**
 * Database table/column metadata for the collections used by the dashboard.
 * Keeps writes safe (only known columns are sent) and converts between the
 * snake_case database representation and the camelCase UI representation.
 */

export const TABLE_BY_COLLECTION: Record<string, string> = {
  candidates: "candidates",
  clients: "clients",
  interviews: "interviews",
  jobs: "job_positions",
  job_positions: "job_positions",
  employees: "employees",
  documents: "employee_documents",
  employee_documents: "employee_documents",
  contracts: "employee_contracts",
  employee_contracts: "employee_contracts",
  leave_requests: "leave_requests",
  attendance: "attendance_records",
  attendance_records: "attendance_records",
  deployments: "placements",
  placements: "placements",
  performance: "performance_reviews",
  performance_reviews: "performance_reviews",
  payroll: "payroll_records",
  payroll_records: "payroll_records",
  onboarding: "onboarding_tasks",
  onboarding_tasks: "onboarding_tasks",
  notifications: "notifications",
  tasks: "tasks",
  communications: "communications",
  staffing_requests: "staffing_requests",
  client_registrations: "client_registrations",
  staff_registrations: "staff_registrations",
  recruitment: "job_applications",
  job_applications: "job_applications",
  contact_enquiries: "contact_enquiries",
  document_library: "document_library",
  document_dispatches: "document_dispatches",
  audit_logs: "audit_logs",
  activities: "activities",
  candidates_documents: "candidate_documents",
  candidate_documents: "candidate_documents",
  exits: "employee_exits",
  employee_exits: "employee_exits",
  employee_training: "employee_training",
  training: "employee_training",
  performance_goals: "performance_goals",
  compensation: "compensation_records",
  compensation_records: "compensation_records",
  exit_tasks: "employee_exit_tasks",
  employee_exit_tasks: "employee_exit_tasks",
  task_comments: "task_comments",
  candidate_matches: "candidate_matches",
  candidate_skills: "candidate_skills",
  candidate_experience: "candidate_experience",
  candidate_education: "candidate_education",
  candidate_references: "candidate_references",
  client_contacts: "client_contacts",
  staffing_request_requirements: "staffing_request_requirements",
  notification_preferences: "notification_preferences",
  role_permissions: "role_permissions",
  system_settings: "system_settings",
  employee_onboarding: "employee_onboarding",
  manager_staff_assignments: "manager_staff_assignments",
  manager_staff_locations: "manager_staff_locations",
  manager_reports: "manager_reports",
  client_staff_allocations: "client_staff_allocations",
  client_feedback: "client_feedback",
  cleaning_bookings: "cleaning_bookings",
};

export const COLUMNS: Record<string, string[]> = {
  candidates: [
    "id", "organization_id", "user_id", "candidate_code", "full_name", "email", "phone",
    "address", "city", "state", "location", "date_of_birth", "gender", "photo_url", "cv_url",
    "skills", "qualifications", "experience_summary", "preferred_roles", "preferred_location",
    "expected_salary", "availability", "source", "status", "notes", "created_at", "updated_at",
  ],
  clients: [
    "id", "organization_id", "user_id", "name", "client_type", "contact_person", "email",
    "phone", "location", "address", "website", "industry", "status", "notes",
    "created_at", "updated_at",
  ],
  interviews: [
    "id", "organization_id", "application_id", "candidate_name", "position", "interview_type",
    "scheduled_at", "location", "interviewer", "status", "notes", "outcome",
    "created_at", "updated_at",
  ],
  job_positions: [
    "id", "organization_id", "category_id", "department_id", "category", "department", "title",
    "slug", "summary", "description", "responsibilities", "requirements", "location",
    "employment_type", "experience_level", "salary_min", "salary_max", "salary_currency",
    "salary_public", "vacancies", "deadline", "status", "is_public", "created_by",
    "created_at", "updated_at",
  ],
  employees: [
    "id", "organization_id", "user_id", "candidate_id", "employee_code", "full_name", "email",
    "phone", "job_title", "department", "employment_type", "employment_category", "hire_date",
    "salary", "work_location", "status", "notes", "created_at", "updated_at",
  ],
  employee_documents: [
    "id", "organization_id", "employee_id", "employee_name", "name", "category", "file_url",
    "expires_at", "status", "notes", "created_at", "updated_at",
  ],
  employee_contracts: [
    "id", "organization_id", "employee_id", "employee_name", "contract_type", "start_date",
    "end_date", "salary", "file_url", "status", "notes", "created_at", "updated_at",
  ],
  leave_requests: [
    "id", "organization_id", "employee_id", "user_id", "employee_name", "leave_type",
    "start_date", "end_date", "days", "reason", "status", "review_note", "reviewed_by",
    "created_at", "updated_at",
  ],
  placements: [
    "id", "organization_id", "employee_id", "staffing_request_id", "client_id", "employee_name",
    "client_name", "position", "work_location", "start_date", "end_date", "status", "notes",
    "created_at", "updated_at",
  ],
  performance_reviews: [
    "id", "organization_id", "employee_id", "employee_name", "reviewer", "period",
    "review_date", "overall_score", "strengths", "improvements", "goals", "status",
    "created_at", "updated_at",
  ],
  payroll_records: [
    "id", "organization_id", "employee_id", "employee_name", "period", "gross_pay",
    "deductions", "net_pay", "currency", "status", "notes", "created_at", "updated_at",
  ],
  onboarding_tasks: [
    "id", "organization_id", "employee_id", "employee_name", "task", "assignee", "due_date",
    "status", "notes", "created_at", "updated_at",
  ],
  notifications: [
    "id", "organization_id", "user_id", "title", "message", "type", "link", "status",
    "created_at", "read_at",
  ],
  tasks: [
    "id", "organization_id", "title", "description", "assigned_to", "assigned_to_id",
    "related_to", "priority", "due_date", "status", "created_at", "updated_at",
  ],
  communications: [
    "id", "organization_id", "recipient", "channel", "subject", "message", "date", "status",
    "related_type", "related_id", "created_by", "created_at",
  ],
  staffing_requests: [
    "id", "organization_id", "client_id", "reference", "full_name", "company_name", "email",
    "phone", "location", "staffing_area", "position_needed", "quantity", "start_date",
    "timeframe", "budget_range", "responsibilities", "details", "notes", "status",
    "assigned_to", "created_at", "updated_at",
  ],
  client_registrations: [
    "id", "organization_id", "reference", "title", "full_name", "work_address", "house_address",
    "nin", "passport_url", "state_of_origin", "lga", "phone", "alternate_phone", "email",
    "services", "staff_categories", "other_staff_category", "house_type", "number_of_wards",
    "household_size", "first_child_age", "last_child_age", "scope_of_job",
    "preferred_communication", "church_fellowship", "declaration_name", "declaration_date",
    "declaration_accepted", "sop_agreed", "sop_reference", "status", "assigned_to", "notes",
    "created_at", "updated_at",
  ],
  staff_registrations: [
    "id", "organization_id", "reference", "title", "full_name", "phone", "alternate_phone",
    "email", "address", "house_address", "bvn", "nin", "city", "state_of_residence",
    "state_of_origin", "staff_categories",
    "other_staff_category", "work_arrangement", "preferred_location", "availability",
    "expected_salary", "years_experience", "skills", "experience_summary", "qualifications",
    "referee_name", "referee_phone", "referee_relationship", "photo_url", "resume_url",
    "declaration_name", "declaration_date", "declaration_accepted", "status", "candidate_id",
    "assigned_to", "notes", "created_at", "updated_at",
  ],
  job_applications: [
    "id", "organization_id", "job_position_id", "candidate_id", "reference", "full_name",
    "email", "phone", "address", "city", "state", "position", "cover_note",
    "experience_summary", "skills", "qualifications", "expected_salary", "availability",
    "cv_url", "passport_photo_url", "status", "source", "notes", "created_at", "updated_at",
  ],
  contact_enquiries: [
    "id", "organization_id", "reference", "name", "email", "phone", "subject", "message",
    "status", "assigned_to", "notes", "created_at", "updated_at",
  ],
  document_library: [
    "id", "organization_id", "audience", "name", "description", "file_name", "storage_bucket",
    "storage_path", "mime_type", "size_bytes", "is_active", "created_at", "updated_at",
  ],
  document_dispatches: [
    "id", "organization_id", "reference", "audience", "engagement_type", "recipient_name",
    "recipient_email", "recipient_phone", "subject", "message", "letter_body", "documents",
    "channels", "channel_results", "status", "access_token", "expires_at", "sent_at",
    "related_type", "related_id", "created_by", "created_at", "updated_at",
  ],
  attendance_records: [
    "id", "organization_id", "employee_id", "employee_name", "work_date", "clock_in",
    "clock_out", "clock_in_at", "clock_out_at", "worked_minutes", "status", "notes",
    "created_at", "updated_at",
  ],
  audit_logs: [
    "id", "organization_id", "actor_id", "actor_email", "action", "entity_type", "entity_id",
    "details", "created_at",
  ],
  activities: [
    "id", "organization_id", "actor_id", "actor_email", "action", "entity_type", "entity_id",
    "summary", "metadata", "created_at",
  ],
  candidate_documents: [
    "id", "organization_id", "candidate_id", "name", "category", "file_url", "file_type",
    "expires_at", "status", "uploaded_at",
  ],
  employee_exits: [
    "id", "organization_id", "employee_id", "employee_name", "exit_type", "exit_date",
    "reason", "status", "notes", "created_at", "updated_at",
  ],
  employee_training: [
    "id", "organization_id", "employee_id", "employee_name", "title", "provider",
    "start_date", "end_date", "status", "certificate_url", "notes", "created_at", "updated_at",
  ],
  performance_goals: [
    "id", "organization_id", "employee_id", "review_id", "title", "description",
    "target_date", "progress", "status", "created_at", "updated_at",
  ],
  compensation_records: [
    "id", "organization_id", "employee_id", "employee_name", "salary", "allowances",
    "deductions", "effective_date", "currency", "notes", "created_at", "updated_at",
  ],
  employee_exit_tasks: [
    "id", "organization_id", "exit_id", "task", "assignee", "due_date", "status", "notes",
    "created_at", "updated_at",
  ],
  task_comments: [
    "id", "organization_id", "task_id", "author", "body", "created_at",
  ],
  candidate_matches: [
    "id", "organization_id", "staffing_request_id", "candidate_id", "score", "rationale",
    "status", "created_by", "created_at", "updated_at",
  ],
  candidate_skills: [
    "id", "organization_id", "candidate_id", "skill", "level", "years_experience", "created_at",
  ],
  candidate_experience: [
    "id", "organization_id", "candidate_id", "employer", "job_title", "start_date", "end_date",
    "description", "created_at",
  ],
  candidate_education: [
    "id", "organization_id", "candidate_id", "institution", "qualification", "field_of_study",
    "start_year", "end_year", "created_at",
  ],
  candidate_references: [
    "id", "organization_id", "candidate_id", "name", "relationship", "phone", "email", "notes",
    "created_at",
  ],
  client_contacts: [
    "id", "organization_id", "client_id", "full_name", "job_title", "email", "phone",
    "is_primary", "created_at",
  ],
  staffing_request_requirements: [
    "id", "organization_id", "staffing_request_id", "requirement", "category", "is_essential",
    "created_at",
  ],
  notification_preferences: [
    "id", "organization_id", "user_id", "email_applications", "email_interviews", "email_leave",
    "email_documents", "whatsapp_enabled", "created_at", "updated_at",
  ],
  role_permissions: [
    "id", "organization_id", "role", "permission", "allowed", "created_at",
  ],
  system_settings: [
    "id", "organization_id", "key", "value", "created_at", "updated_at",
  ],
  employee_onboarding: [
    "id", "organization_id", "employee_id", "status", "start_date", "completed_at", "notes",
    "created_at", "updated_at",
  ],
  organization_settings: ["id", "organization_id", "key", "value", "created_at", "updated_at"],
  profiles: [
    "id", "organization_id", "full_name", "email", "phone", "avatar_url", "is_active",
    "created_at", "updated_at",
  ],
  user_roles: ["id", "user_id", "organization_id", "role", "created_at"],
  manager_staff_assignments: [
    "id", "organization_id", "manager_id", "staff_id", "assigned_location", "assigned_lat",
    "assigned_lng", "current_location", "current_lat", "current_lng", "location_updated_at",
    "status", "notes", "assigned_by", "created_at", "updated_at",
  ],
  manager_staff_locations: [
    "id", "organization_id", "assignment_id", "staff_id", "manager_id", "location_label",
    "latitude", "longitude", "accuracy_m", "recorded_at", "created_at",
  ],
  manager_reports: [
    "id", "organization_id", "reference", "manager_id", "staff_id", "report_type", "title",
    "content", "location", "report_date", "period_start", "period_end", "status",
    "review_note", "reviewed_by", "reviewed_at", "created_at", "updated_at",
  ],
  client_staff_allocations: [
    "id", "organization_id", "client_user_id", "employee_id", "position", "work_location",
    "start_date", "end_date", "status", "notes", "allocated_by", "created_at", "updated_at",
  ],
  client_feedback: [
    "id", "organization_id", "client_user_id", "staff_id", "reference", "feedback_type",
    "subject", "message", "status", "review_note", "reviewed_by", "reviewed_at",
    "created_at", "updated_at",
  ],
  cleaning_bookings: [
    "id", "organization_id", "reference", "full_name", "phone", "email", "service",
    "property_location", "property_type", "bedrooms", "bathrooms", "preferred_date",
    "instructions", "status", "assigned_to", "notes", "created_at", "updated_at",
  ],
};

export const ARRAY_COLUMNS = new Set([
  "skills", "tags", "services", "staff_categories", "preferred_communication",
]);
export const BOOLEAN_COLUMNS = new Set([
  "salary_public", "is_public", "is_active", "is_paid", "is_primary", "is_essential",
  "email_applications", "email_interviews", "email_leave", "email_documents", "whatsapp_enabled",
  "allowed", "sop_agreed", "declaration_accepted",
]);
export const NUMERIC_COLUMNS = new Set([
  "expected_salary", "salary", "salary_min", "salary_max", "gross_pay", "deductions",
  "net_pay", "overall_score", "quantity", "days", "vacancies", "rating", "allowances",
  "score", "progress", "years_experience", "start_year", "end_year", "number_of_wards",
  "household_size", "size_bytes", "assigned_lat", "assigned_lng", "current_lat",
  "current_lng", "latitude", "longitude", "accuracy_m", "worked_minutes",
  "bedrooms", "bathrooms",
]);

export function tableFor(collection: string) {
  return TABLE_BY_COLLECTION[collection] ?? collection;
}

export function toSnake(key: string) {
  return key.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`);
}

export function toCamel(key: string) {
  return key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
}

export function camelRow(row: Record<string, unknown>) {
  const out: Record<string, unknown> = { ...row };
  for (const [key, value] of Object.entries(row)) {
    const camel = toCamel(key);
    if (camel !== key && !(camel in out)) out[camel] = value;
  }
  return out;
}

/**
 * Convert a UI/API record into a safe database payload with only known columns.
 */
export function toDbPayload(
  table: string,
  record: Record<string, unknown>,
  options: { includeId?: boolean; includeOrg?: boolean } = {},
) {
  const columns = new Set(COLUMNS[table] ?? []);
  const payload: Record<string, unknown> = {};

  for (const [rawKey, rawValue] of Object.entries(record)) {
    const snake = toSnake(rawKey);
    const column = columns.has(snake) ? snake : columns.has(rawKey) ? rawKey : null;
    if (!column) continue;
    if (column === "id" && !options.includeId) continue;
    if (column === "organization_id" && !options.includeOrg) continue;
    if (column === "created_at" || column === "updated_at") continue;

    let value = rawValue;
    if (value === "" || value === undefined) value = null;

    if (value !== null) {
      if (ARRAY_COLUMNS.has(column)) {
        value = Array.isArray(value)
          ? value
          : String(value).split(",").map((s) => s.trim()).filter(Boolean);
      } else if (BOOLEAN_COLUMNS.has(column)) {
        value = value === true || value === "true" || value === "on" || value === 1 || value === "1";
      } else if (NUMERIC_COLUMNS.has(column)) {
        const n = Number(String(value).replace(/[^0-9.-]/g, ""));
        value = Number.isFinite(n) ? n : null;
      } else if (column === "priority" && !["low", "medium", "high", "urgent"].includes(String(value))) {
        value = "medium";
      }
    }

    payload[column] = value;
  }

  return payload;
}

export function isPlainId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
