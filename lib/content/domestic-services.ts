/**
 * Content for Beryl's domestic services beyond staffing: cleaning,
 * fumigation, laundry and staff support, taken from the Beryl Domestic
 * Services posters.
 */

export const domesticRoles = [
  "Maid",
  "Nanny",
  "Cook / Chef",
  "Butler",
  "Gardener",
  "Housekeeper",
  "Cleaner",
  "Driver",
  "Home Manager",
] as const;

export const domesticAssurances = [
  "Thoroughly Screened",
  "Professionally Trained",
  "72 Hours Deployment",
] as const;

export const domesticSupportServices = [
  "House Cleaning Services",
  "Domestic Staff Outsourcing",
  "Industrial Cleaning Services",
  "Recruitment and Training Consultancy",
] as const;

export const cleaningServices = [
  {
    name: "Deep Cleaning",
    text: "Thorough top-to-bottom cleaning for homes, offices and premises.",
  },
  {
    name: "Post Construction Cleaning",
    text: "Removing dust, debris, paint marks and site remnants after building or renovation work.",
  },
  {
    name: "Upholstery Services",
    text: "Deep cleaning for sofas, rugs, curtains and other soft furnishings.",
  },
  {
    name: "Industrial Cleaning",
    text: "Reliable cleaning for offices, facilities and commercial spaces.",
  },
  {
    name: "Janitorial Cleaning",
    text: "Scheduled day-to-day cleaning and maintenance support.",
  },
  {
    name: "Fumigation",
    text: "Pest control and fumigation for healthier homes and workplaces.",
  },
] as const;

export const laundryServices = [
  {
    name: "Residential Laundry",
    text: "Wash, dry and fold for households and families.",
  },
  {
    name: "Commercial Laundry",
    text: "Laundry support for offices, hotels, gyms and businesses.",
  },
  {
    name: "Industrial Laundry",
    text: "Higher-volume laundry for large premises and institutions.",
  },
] as const;

export const domesticServicesPhoneNumbers = [
  "08109152090",
  "07045393560",
  "09033905066",
] as const;
