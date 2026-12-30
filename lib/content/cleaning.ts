/**
 * Content and configuration for the Abuja cleaning & fumigation website.
 * Kept in one place so copy, contact details and booking options stay in sync.
 */

export const cleaningConfig = {
  name: "Beryl Cleaning & Fumigation",
  shortName: "Beryl Cleaning",
  motto: "One call cleans it all…",
  description:
    "Premium residential, commercial and industrial cleaning, plus fumigation and pest control for homes and businesses across Abuja.",
  phoneDisplay: "+234 810 915 2090",
  phoneHref: "tel:+2348109152090",
  whatsappNumber: "2348109152090",
  whatsappHref: "https://wa.me/2348109152090",
  location: "Abuja, Federal Capital Territory, Nigeria",
  hours: "Monday – Saturday, 8:00 AM – 6:00 PM",
  serviceAreas: [
    "Abuja Municipal",
    "Maitama",
    "Asokoro",
    "Wuse",
    "Garki",
    "Jabi",
    "Utako",
    "Gwarinpa",
    "Lugbe",
    "Kubwa",
    "Apo",
    "Guzape",
  ],
  socials: {
    whatsapp: "https://wa.me/2348109152090",
    instagram: "https://www.instagram.com/berylcleaningabuja",
    facebook: "https://www.facebook.com/berylcleaningabuja",
    x: "https://x.com/berylcleanabuja",
  },
  defaultWhatsAppMessage:
    "Hello Beryl Cleaning & Fumigation, I would like to book a cleaning service in Abuja.",
} as const;

export function cleaningWhatsAppUrl(message: string = cleaningConfig.defaultWhatsAppMessage) {
  return `${cleaningConfig.whatsappHref}?text=${encodeURIComponent(message)}`;
}

export const CLEANING_SERVICE_EVENT = "beryl:cleaning-service";

export const cleaningServiceGroups = [
  {
    id: "residential",
    name: "Residential Cleaning",
    kicker: "For homes & apartments",
    summary:
      "Come home to a fresh, healthy space. From routine upkeep to a full top-to-bottom reset, we clean every room with care and respect for your home.",
    image: "/images/cleaning/residential-cleaning.jpg",
    imageAlt: "Two uniformed Beryl cleaners vacuuming and wiping down a bright living room",
    ctaLabel: "Book residential cleaning",
    ctaService: "regular-home-cleaning",
    services: [
      {
        value: "regular-home-cleaning",
        label: "Regular home cleaning",
        description: "Weekly or scheduled upkeep for every room.",
      },
      {
        value: "deep-cleaning",
        label: "Deep cleaning",
        description: "Top-to-bottom detail, including hidden corners.",
      },
      {
        value: "post-construction-cleaning",
        label: "Post-construction cleaning",
        description: "Dust, debris and paint marks cleared after works.",
      },
      {
        value: "move-in-move-out-cleaning",
        label: "Move-in / move-out cleaning",
        description: "A spotless handover, ready for the next chapter.",
      },
      {
        value: "apartment-cleaning",
        label: "Apartment cleaning",
        description: "Flexible cleaning for flats and serviced apartments.",
      },
    ],
  },
  {
    id: "commercial",
    name: "Commercial Cleaning",
    kicker: "For offices, retail & industry",
    summary:
      "A clean business makes the right impression. We keep offices, showrooms, facilities and industrial spaces presentable, healthy and running smoothly.",
    image: "/images/cleaning/office-cleaning.jpg",
    imageAlt: "Beryl cleaners polishing floors and glass partitions in a modern office reception",
    ctaLabel: "Book commercial cleaning",
    ctaService: "office-cleaning",
    services: [
      {
        value: "office-cleaning",
        label: "Office cleaning",
        description: "Desks, floors, washrooms and shared spaces.",
      },
      {
        value: "corporate-facility-cleaning",
        label: "Corporate facility cleaning",
        description: "Scheduled cleaning for larger facilities and teams.",
      },
      {
        value: "retail-showroom-cleaning",
        label: "Retail & showroom cleaning",
        description: "Make every display and entrance shine.",
      },
      {
        value: "building-maintenance-cleaning",
        label: "Building maintenance cleaning",
        description: "Common areas, lobbies and ongoing upkeep.",
      },
      {
        value: "industrial-warehouse-cleaning",
        label: "Industrial & warehouse cleaning",
        description: "Heavy-duty floor scrubbing and production areas.",
      },
      {
        value: "exterior-pressure-washing",
        label: "Exterior pressure washing",
        description: "Driveways, loading bays and building exteriors.",
      },
    ],
  },
  {
    id: "fumigation",
    name: "Fumigation & Pest Control",
    kicker: "For lasting peace of mind",
    summary:
      "Protect your family, staff and property from unwanted pests. Our trained technicians use targeted, professional-grade treatments with clear safety guidance.",
    image: "/images/cleaning/kitchen-deep-cleaning.jpg",
    imageAlt: "A Beryl cleaner carefully degreasing and sanitising a kitchen extractor hood",
    ctaLabel: "Book fumigation & pest control",
    ctaService: "residential-fumigation",
    services: [
      {
        value: "residential-fumigation",
        label: "Residential fumigation",
        description: "Targeted treatment for homes and apartments.",
      },
      {
        value: "commercial-fumigation",
        label: "Commercial fumigation",
        description: "Discreet pest treatment for offices and facilities.",
      },
      {
        value: "insect-control",
        label: "Insect control",
        description: "Cockroaches, ants, mosquitoes and more.",
      },
      {
        value: "rodent-control",
        label: "Rodent control",
        description: "Safe, effective rat and mouse management.",
      },
      {
        value: "preventive-pest-management",
        label: "Preventive pest management",
        description: "Scheduled checks to keep pests from returning.",
      },
    ],
  },
] as const;

export type CleaningServiceGroup = (typeof cleaningServiceGroups)[number];
export type CleaningService = CleaningServiceGroup["services"][number];
export type CleaningServiceValue = CleaningService["value"];

export const CLEANING_SERVICE_VALUES = cleaningServiceGroups.flatMap((group) =>
  group.services.map((service) => service.value),
) as [CleaningServiceValue, ...CleaningServiceValue[]];

export const cleaningServiceLabel = (value: string) => {
  for (const group of cleaningServiceGroups) {
    const match = group.services.find((service) => service.value === value);
    if (match) return match.label;
  }
  return value;
};

export const cleaningServiceGroupName = (value: string) => {
  for (const group of cleaningServiceGroups) {
    if (group.services.some((service) => service.value === value)) return group.name;
  }
  return "";
};

export const PROPERTY_TYPES = [
  "House",
  "Apartment",
  "Office",
  "Commercial Building",
  "Other",
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const cleaningPillars = [
  {
    title: "Homes & apartments",
    text: "Routine, deep and move-in cleaning for every room.",
  },
  {
    title: "Offices & retail",
    text: "Workspaces, showrooms and facilities kept spotless.",
  },
  {
    title: "Industrial & exterior",
    text: "Warehouses, floors and exteriors handled with pro equipment.",
  },
  {
    title: "Fumigation & pest control",
    text: "Targeted treatments for insects, rodents and prevention.",
  },
] as const;

export const cleaningProcessSteps = [
  {
    step: "01",
    title: "Book",
    text: "Tell us what you need using the booking form, a phone call, or a quick WhatsApp message. It takes less than two minutes.",
  },
  {
    step: "02",
    title: "Confirm",
    text: "We review the details, confirm the scope and price, and agree a date and time that suits you — no guesswork.",
  },
  {
    step: "03",
    title: "We Clean",
    text: "Our uniformed, fully equipped team arrives on schedule and leaves your space spotless. You check the finish; we make it right.",
  },
] as const;

export const cleaningReasons = [
  {
    title: "Trained & uniformed team",
    text: "Professional, courteous cleaners who respect your home, workplace and privacy.",
  },
  {
    title: "Pro equipment & safe products",
    text: "Industrial scrubbers, extraction and pressure-washing gear, plus family- and pet-friendly supplies where needed.",
  },
  {
    title: "One team for every space",
    text: "Homes, offices, showrooms, warehouses and exteriors — routine, deep, industrial and pest control under one roof.",
  },
  {
    title: "Clear, upfront pricing",
    text: "We confirm the scope and cost before we arrive, so there are no surprises when the job is done.",
  },
  {
    title: "Flexible scheduling",
    text: "One-off, weekly or monthly visits, with slots that work around your household or business hours.",
  },
  {
    title: "Satisfaction-first finish",
    text: "We walk through the finished work with you and won't consider a job done until you're happy.",
  },
] as const;

export const cleaningTestimonials = [
  {
    quote:
      "From the kitchen extractor to the last skirting board, every corner was spotless. The team arrived on time and treated our home with real care.",
    name: "Amina Y.",
    area: "Maitama, Abuja",
    service: "Deep cleaning",
  },
  {
    quote:
      "Our office feels brighter and more professional. Scheduling around our working hours was easy, and the results speak for themselves.",
    name: "Daniel O.",
    area: "Wuse II, Abuja",
    service: "Office cleaning",
  },
  {
    quote:
      "I sent one WhatsApp message and the rest was handled. They explained the treatment, arrived when they said they would, and the pests are gone.",
    name: "Chinedu A.",
    area: "Gwarinpa, Abuja",
    service: "Fumigation & pest control",
  },
] as const;

export const cleaningFaqs = [
  {
    question: "Which areas of Abuja do you cover?",
    answer:
      "We serve homes, offices and facilities across Abuja and its environs, including Maitama, Asokoro, Wuse, Garki, Jabi, Utako, Gwarinpa, Lugbe, Kubwa, Apo and Guzape. Not sure if you're in range? Call or WhatsApp us with your location and we'll confirm.",
  },
  {
    question: "How do I book a cleaning or fumigation service?",
    answer:
      "Fill in the booking form on this page, call +234 810 915 2090, or send us a WhatsApp message. We'll confirm the scope, price and a convenient date and time before the visit.",
  },
  {
    question: "Do I need to provide cleaning supplies or equipment?",
    answer:
      "No. Our team arrives with professional cleaning products, tools and equipment, including specialist machines for deep cleaning, industrial floors and exterior pressure washing. If you'd prefer we use a specific product you already have, just let us know.",
  },
  {
    question: "What is the difference between regular and deep cleaning?",
    answer:
      "Regular cleaning keeps your space tidy with routine surface care: dusting, mopping, vacuuming, kitchen wipe-downs and bathrooms. Deep cleaning goes further — descaling, degreasing, skirting boards, inside cupboards and appliances, and detailed attention to built-up dirt and hidden corners.",
  },
  {
    question: "Is fumigation safe for children and pets?",
    answer:
      "We use professional-grade treatments and give you clear preparation and re-entry instructions before and after every fumigation. Tell us about children, pets, allergies or anyone pregnant when booking so we can recommend the safest approach and timing.",
  },
  {
    question: "Can I reschedule or cancel my booking?",
    answer:
      "Yes. Just call or WhatsApp us as early as possible before your scheduled visit and we'll move it to a more convenient date at no extra stress.",
  },
] as const;
