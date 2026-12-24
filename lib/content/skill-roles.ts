export type SkillRole = {
  slug: string;
  name: string;
  description: string;
  image: string;
  /** Optional object-position utility for portrait photos. */
  position?: string;
};

export const skillRoles: readonly SkillRole[] = [
  {
    slug: "cleaner",
    name: "Cleaner",
    description: "Deep cleaning, laundry, and routine home upkeep.",
    image: "/images/skills/cleaner.jpg",
    position: "object-[50%_28%]",
  },
  {
    slug: "housekeeper",
    name: "Housekeeper",
    description: "Day-to-day household organisation and home care.",
    image: "/images/skills/housekeeper.jpg",
  },
  {
    slug: "nanny",
    name: "Nanny",
    description: "Attentive, dependable child care for growing families.",
    image: "/images/skills/nanny.jpg",
  },
  {
    slug: "caregiver",
    name: "Caregiver",
    description: "Compassionate support for elderly or recovering family members.",
    image: "/images/skills/caregiver.jpg",
  },
  {
    slug: "chef",
    name: "Chef",
    description: "Skilled meal planning, cooking, and kitchen management.",
    image: "/images/skills/chef.jpg",
  },
  {
    slug: "driver",
    name: "Driver",
    description: "Safe, reliable private and family transportation.",
    image: "/images/skills/driver.jpg",
  },
  {
    slug: "gardener",
    name: "Gardener",
    description: "Garden care and outdoor space maintenance.",
    image: "/images/skills/gardener.jpg",
  },
  {
    slug: "security-guard",
    name: "Security Guard",
    description: "Trained, vetted security presence for homes and premises.",
    image: "/images/skills/security-guard.jpg",
  },
  {
    slug: "butler",
    name: "Butler",
    description: "Formal household service and hospitality at the table.",
    image: "/images/skills/butler.jpg",
    position: "object-[50%_40%]",
  },
  {
    slug: "personal-assistant",
    name: "Personal Assistant",
    description: "Organised administrative and personal support for busy schedules.",
    image: "/images/skills/personal-assistant.jpg",
    position: "object-[50%_25%]",
  },
  {
    slug: "house-manager",
    name: "House Manager",
    description: "Coordination and oversight of daily household operations.",
    image: "/images/skills/house-manager.jpg",
    position: "object-[50%_28%]",
  },
];
