export const siteConfig = {
  name: "Beryl Technology Ltd.",
  shortName: "BTL",
  tagline: "Human capital development",
  description:
    "Beryl Technology Ltd. connects homes and corporate communities with trained, verified and certified domestic staff, plus cleaning, laundry, training, and beauty, wellness and professional staffing.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://beryl-home-and-careers.lovable.app",
  phone: "0903 390 5066",
  phoneHref: "tel:09033905066",
  email: "beryldomestics@gmail.com",
  emailHref: "mailto:beryldomestics@gmail.com",
  location: "Nigeria",
  socials: {
    whatsapp: "https://wa.me/2349033905066",
  },
} as const;

export const navItems = [
  { label: "Home", href: "/" },
  { label: "Staffing services", href: "/services" },
  { label: "Clients", href: "/clients" },
  { label: "Careers", href: "/careers" },
  { label: "Jobs", href: "/jobs" },
  { label: "Contact", href: "/contact" },
] as const;

export const serviceNav = [
  { label: "Household support", href: "/services/household-staffing" },
  { label: "Cleaning & fumigation", href: "/services#cleaning" },
  { label: "Laundry services", href: "/services#laundry" },
  { label: "Beauty & wellness", href: "/services/beauty-wellness-staffing" },
  { label: "Professional roles", href: "/services/corporate-staffing" },
  { label: "Training & certification", href: "/services/domestic-staff-training" },
  { label: "All staffing services", href: "/services" },
] as const;

export const serviceAreas = [
  {
    slug: "household-staffing",
    title: "Household Support",
    short: "Support for the everyday.",
    description:
      "Trained, verified and certified domestic staff for the home — maids, nannies, cooks, housekeepers, drivers, gardeners and more.",
    roles: [
      "Maids and housekeepers",
      "Nannies and caregivers",
      "Cooks and chefs",
      "Butlers, drivers, gardeners and cleaners",
      "House managers and personal assistants",
      "Security guards and home support staff",
    ],
    image: "/images/hero-home-staffing.jpg",
    cta: { label: "For homes", href: "/services#domestic-staff" },
  },
  {
    slug: "beauty-wellness-staffing",
    title: "Beauty & Wellness",
    short: "Skill that helps people shine.",
    description:
      "See opportunities for spa and salon coordinators, lash and brow technicians, and braiders.",
    roles: [
      "Spa coordinators",
      "Salon coordinators",
      "Lash and brow technicians",
      "Professional braiders",
      "Other beauty professionals",
    ],
    image: "/images/beauty-wellness.jpg",
    cta: { label: "Explore open roles", href: "/jobs" },
  },
  {
    slug: "corporate-staffing",
    title: "Professional Roles",
    short: "Talent beyond the home.",
    description:
      "Connect with roles in corporate communities, including marketing and videography.",
    roles: [
      "Digital marketing managers",
      "Videographers",
      "Administrative professionals",
      "Other corporate and creative roles",
    ],
    image: "/images/corporate-team.jpg",
    cta: { label: "For organisations", href: "/services#corporate-staffing" },
  },
] as const;
