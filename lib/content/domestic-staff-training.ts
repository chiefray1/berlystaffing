/**
 * Content for Beryl's domestic staff training, verification and certification
 * programme, shown on the public services site and in the Client SOP.
 */

export const trainingProgrammePillars = [
  {
    slug: "training",
    title: "Domestic Staff Training",
    summary:
      "Practical, role-specific training that prepares staff for the standards of a professional home.",
    points: [
      "Household management, cleaning, laundry and home organisation",
      "Child care, elderly care and first-response basics",
      "Meal planning, cooking and kitchen hygiene",
      "Etiquette, communication and client confidentiality",
      "Health, safety and day-to-day professionalism",
    ],
  },
  {
    slug: "verification",
    title: "Staff Verification",
    summary:
      "Every candidate is screened before deployment so clients can hire with confidence.",
    points: [
      "Identity, address and guarantor checks",
      "Reference and previous-employer confirmation",
      "Medical fitness tests for staff",
      "Law enforcement background checks",
      "Staff verification exercise and profile review",
    ],
  },
  {
    slug: "certification",
    title: "Certification",
    summary:
      "Staff who complete training and verification are certified and ready for deployment.",
    points: [
      "Certificate of training and certification",
      "Verified staff profile on the Beryl register",
      "Role-matched deployment with clear job scope",
      "Refresher training and performance follow-up",
      "Replacement and support under the Beryl model",
    ],
  },
] as const;

export const trainingPathways = [
  "Nanny and child care",
  "Housekeeper and home support",
  "Caregiver (basic and health background)",
  "Cook and chef",
  "Driver",
  "Butler, house manager and personal assistant",
  "Security and facility support",
] as const;

export const trainingSteps = [
  {
    number: "01",
    title: "Enrol or request trained staff",
    text: "Staff register with Beryl for training, or clients tell us the role and skills they need at home.",
  },
  {
    number: "02",
    title: "Training and assessment",
    text: "Candidates complete practical, role-specific training and are assessed on the skills that matter at work.",
  },
  {
    number: "03",
    title: "Verification and medicals",
    text: "We confirm identity, references, guarantors, medical fitness and optional law enforcement checks.",
  },
  {
    number: "04",
    title: "Certification and deployment",
    text: "Certified staff are matched to a household or role, deployed with a clear scope, and supported after placement.",
  },
] as const;

export const estateTrainingProgramme = {
  title: "Group Domestic Staff Training hosted in your estate",
  summary:
    "Practical training for a more skilled, reliable and professional household team, brought directly to your estate.",
  details: [
    { label: "Training coverage", value: "Housekeepers, Maids, Nannies" },
    {
      label: "Modules",
      value: "Etiquette, Hygiene, Safety, Role Responsibility, Communication",
    },
    { label: "Duration", value: "Two-day intensive training" },
    { label: "Certificate", value: "Certificate awarded" },
    { label: "Venue", value: "House 46, First Avenue, EFAB Estate Dakwa, Deidei Abuja" },
  ],
} as const;
