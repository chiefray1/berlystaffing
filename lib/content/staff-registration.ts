/**
 * Option lists shared by the Staff Registration Form and the server-side
 * validation for `/api/public/staff-registration`.
 */
import { TITLE_OPTIONS } from "./client-registration";

export { TITLE_OPTIONS };

export const STAFF_ROLE_OPTIONS = [
  "Nanny",
  "House Support Staff (HSS)",
  "Housekeeper",
  "Butler",
  "House Manager",
  "Caregiver (with health background)",
  "Caregiver (without medical knowledge)",
  "Cook",
  "Chef",
  "Driver",
  "Spa Coordinator",
  "Salon Coordinator",
  "Lash & Brow Technician",
  "Professional Braider",
  "Digital Marketing Manager",
  "Videographer",
  "Administrative Professional",
] as const;

export const WORK_ARRANGEMENT_OPTIONS = ["Live-in", "Live-out", "Either"] as const;

export const AVAILABILITY_OPTIONS = [
  "Immediately",
  "Within 2 weeks",
  "Within 1 month",
  "More than 1 month",
] as const;

export const STAFF_STATUS_OPTIONS = [
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under review" },
  { value: "contacted", label: "Contacted" },
  { value: "screening", label: "Screening" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "placed", label: "Placed" },
  { value: "declined", label: "Declined" },
] as const;

export type StaffRegistrationPayload = {
  title: (typeof TITLE_OPTIONS)[number];
  fullName: string;
  phone: string;
  alternatePhone?: string;
  email: string;
  address?: string;
  city?: string;
  stateOfResidence?: string;
  stateOfOrigin?: string;
  staffCategories: (typeof STAFF_ROLE_OPTIONS)[number][];
  otherStaffCategory?: string;
  workArrangement: (typeof WORK_ARRANGEMENT_OPTIONS)[number];
  preferredLocation?: string;
  availability: (typeof AVAILABILITY_OPTIONS)[number];
  expectedSalary?: number;
  yearsExperience?: number;
  skills?: string;
  experienceSummary?: string;
  qualifications?: string;
  refereeName?: string;
  refereePhone?: string;
  refereeRelationship?: string;
  declarationAccepted: true;
};
