/**
 * Content of the Client Standard Operating Procedure (SOP) from SOP.docx.
 * Reference: BTL/HR/SOP/DSD-010.
 */

export const CLIENT_SOP_REFERENCE = "BTL/HR/SOP/DSD-010";

export const clientSopServices = [
  "Human Resources Consulting",
  "Domestic Staff Outsourcing",
  "Industrial/Domestic Cleaning Services",
  "Hotel/Hospitality Management",
  "Domestic Staff Training, Verification & Certification",
  "Security Consultancy Services",
] as const;

export const clientsStatutoryFees = [
  {
    number: "I",
    item: "Registration Fee",
    amount: "₦50,000 private / ₦100,000 for Corporate",
    note: "Mandatory · non-refundable",
  },
  {
    number: "II",
    item: "Medical Tests for Staff",
    amount: "₦48,500",
    note: "Mandatory, either by BTL or client",
  },
  {
    number: "III",
    item: "Law Enforcement Background Checks",
    amount: "₦65,000",
    note: "Optional by client",
  },
  {
    number: "IV",
    item: "Staff Verification Exercise",
    amount: "₦38,000",
    note: "Cost by BTL",
  },
  {
    number: "V",
    item: "Staff Uniform",
    amount: "₦35,000",
    note: "Cost by BTL",
  },
] as const;

export const staffSalaryStructure = [
  { role: "Home Support Staff", basic: "₦150,000", experienced: "₦200,000" },
  { role: "Nanny", basic: "₦170,000", experienced: "₦220,000" },
  { role: "Housekeeper", basic: "₦190,000", experienced: "₦270,000" },
  { role: "Butler", basic: "₦300,000", experienced: "₦370,000" },
  { role: "Caregivers with health background", basic: "₦250,000", experienced: "₦300,000" },
  { role: "Caregivers without a Medical knowledge", basic: "₦180,000", experienced: "₦250,000" },
  { role: "Cook", basic: "₦220,000", experienced: "₦300,000" },
  { role: "Driver", basic: "₦250,000", experienced: "₦350,000" },
  { role: "Chef", basic: "₦380,000", experienced: "₦470,000" },
] as const;

export const staffConversionPolicy = {
  authorizedFee: "₦400,000",
  unauthorizedPenalty: "₦1,000,000",
} as const;

export const clientSopPaymentDetails = {
  accountName: "BERYL TECHNOLOGY LTD",
  accountNumber: "0684027518",
  bank: "GTBank",
} as const;

export const clientSopDeploymentTerms = [
  {
    title: "Registration Validity",
    text: "Valid for one year (12) months; renewable at 50% of the current fee on expiration.",
  },
  {
    title: "Uniforms",
    text: "A set of uniform, footwear, and deodorant on company arrangements.",
  },
  {
    title: "Opting Out of Medicals / Security Background Checks",
    text: "Clients who opt out should give us a Preference Letter, email, or WhatsApp message stating the reason for the decision, and give us a copy of the medical fit test conducted on the staff.",
  },
  {
    title: "Staff Salaries",
    text: "Staff salaries shall be paid in six (6) months bulk payments or as agreed with the client.",
  },
] as const;

export const clientSopScopeNotes = [
  "All BTL domestic staff shall perform duties strictly within the specific job category and scope for which they are recruited and deployed.",
  "BTL staff are engaged for a stipulated job purpose as stated in the clause below in the client's preferences SOP meeting.",
  "All work should be performed within the client's home operational boundaries.",
  "Any duty outside the staff member's stipulated job scope or outside the client's home, where required on a regular or substantial basis, shall be discussed with BTL and may require additional staffing, adjustment of duties, revised service terms, and/or appropriate compensation.",
  "The detailed scope of duties for each staff category shall be as stated in the applicable form below, the Service Agreement, and the Staff Job Description.",
  "The client is expected to outline specific job functions during the preference meeting for clarity.",
] as const;
