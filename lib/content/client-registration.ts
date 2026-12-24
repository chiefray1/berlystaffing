/**
 * Option lists shared by the Client Registration Form (from SOP.docx, page 2)
 * and the server-side validation for `/api/public/client-registration`.
 */

export const TITLE_OPTIONS = ["Mr.", "Mrs.", "Ms.", "Miss"] as const;

export const SERVICE_OPTIONS = [
  "Domestic Staff Outsourcing",
  "Domestic & Industrial Cleaning Services",
  "Laundry Services",
  "Fumigation Services",
  "Training",
  "Hotel Management/Consulting",
  "HR Consulting",
  "Security Consultancy",
] as const;

export const STAFF_CATEGORY_OPTIONS = [
  "Maid",
  "Nanny",
  "HSS",
  "Chef",
  "Cook",
  "Housekeeper",
  "Butler",
  "Driver",
  "Gardener",
  "Cleaner",
  "Caregiver",
  "House Manager",
  "Security Guard",
] as const;

export const COMMUNICATION_OPTIONS = [
  "Phone calls",
  "WhatsApp chats & calls",
  "Email",
  "In-person",
] as const;

export const SCOPE_LABELS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"] as const;

/** Today's date (YYYY-MM-DD) in the company timezone, for server-side forms. */
export function todayIso(timeZone: string = process.env.TIMEZONE || "Africa/Lagos") {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export type ClientRegistrationPayload = {
  title: (typeof TITLE_OPTIONS)[number];
  fullName: string;
  workAddress: string;
  houseAddress: string;
  nin: string;
  passportUrl?: string;
  stateOfOrigin: string;
  lga: string;
  phone: string;
  alternatePhone: string;
  email: string;
  services: (typeof SERVICE_OPTIONS)[number][];
  staffCategories: (typeof STAFF_CATEGORY_OPTIONS)[number][];
  otherStaffCategory: string;
  houseType: string;
  numberOfWards?: number;
  householdSize?: number;
  firstChildAge: string;
  lastChildAge: string;
  scopeOfJob: string[];
  preferredCommunication: (typeof COMMUNICATION_OPTIONS)[number][];
  churchFellowship: "Yes" | "No" | "";
  declarationAccepted: true;
  sopAgreed: true;
};
