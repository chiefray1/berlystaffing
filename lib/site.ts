export const siteConfig = {
  name: "Beryl Technology Ltd.",
  shortName: "BTL",
  tagline: "Human capital development",
  description:
    "Beryl Technology Ltd. connects homes and corporate communities with domestic, beauty, and professional staffing opportunities.",
  url: "https://beryl-home-and-careers.lovable.app",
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
  { label: "About", href: "/about" },
  { label: "Staffing services", href: "/services" },
  { label: "Careers", href: "/careers" },
  { label: "Jobs", href: "/jobs" },
  { label: "Contact", href: "/contact" },
] as const;

export const serviceAreas = [
  {
    slug: "household-staffing",
    title: "Household Support",
    short: "Support for the everyday.",
    description:
      "Explore personal assistant and house supervisor opportunities for home-focused support.",
    roles: [
      "Personal assistants",
      "House supervisors",
      "Domestic support personnel",
      "Other household roles configurable by administrators",
    ],
    image: "https://beryl-home-and-careers.lovable.app/assets/beryl-home-staffing-AMB84wjQ.jpg",
    cta: { label: "For homes", href: "/jobs#client-request" },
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
    image: "https://beryl-home-and-careers.lovable.app/assets/beryl-beauty-staffing-Bf2g0Vw7.jpg",
    cta: { label: "Explore open roles", href: "/careers" },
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
    image: "https://beryl-home-and-careers.lovable.app/assets/beryl-corporate-staffing-DaiE8v-s.jpg",
    cta: { label: "For organisations", href: "/jobs#client-request" },
  },
] as const;
