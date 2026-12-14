import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { slugify } from "@/lib/jobs/href";
import { getOrgId } from "./store";

export type PublicJob = {
  id: string;
  slug: string;
  title: string;
  category?: string | null;
  department?: string | null;
  location?: string | null;
  employmentType?: string | null;
  experienceLevel?: string | null;
  summary?: string | null;
  description?: string | null;
  responsibilities?: string | null;
  requirements?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency?: string | null;
  salaryPublic?: boolean | null;
  vacancies?: number | null;
  deadline?: string | null;
};

export type { JobRef } from "@/lib/jobs/href";
export { jobHref, slugify } from "@/lib/jobs/href";

const FALLBACK_JOBS: PublicJob[] = [
  {
    id: "",
    slug: "spa-coordinator",
    title: "Spa Coordinator",
    category: "Beauty & Wellness",
    department: "Beauty & Wellness",
    location: "Lagos, Nigeria",
    employmentType: "Full-time",
    experienceLevel: "Mid-level",
    summary: "Coordinate daily spa operations and deliver a welcoming, professional client experience.",
    description:
      "Beryl Technology Ltd. is looking for a calm, organised Spa Coordinator to run the day-to-day flow of an upscale spa. You will be the first point of contact for clients, keep the team organised, and make sure every visit feels considered and restorative.",
    responsibilities:
      "Open and close the spa, manage appointment schedules, greet clients, coordinate therapists, monitor supplies, handle payments and daily reporting, and maintain a clean, welcoming environment.",
    requirements:
      "Experience in spa, salon, or hospitality coordination; excellent communication; strong organisation; a professional and discreet manner; available to work weekends where required.",
  },
  {
    id: "",
    slug: "salon-coordinator",
    title: "Salon Coordinator",
    category: "Beauty & Wellness",
    department: "Beauty & Wellness",
    location: "Lagos, Nigeria",
    employmentType: "Full-time",
    experienceLevel: "Mid-level",
    summary: "Support salon schedules, client flow, and team coordination with care and professionalism.",
    description:
      "We are hiring a Salon Coordinator to keep a busy salon running smoothly. You will manage bookings, support the stylists and technicians, and help clients feel looked after from arrival to departure.",
    responsibilities:
      "Manage the appointment book, confirm bookings, welcome clients, coordinate staff rotas, handle product stock, support POS and payments, and keep the salon presentable.",
    requirements:
      "Prior salon or customer-service experience, confident communication, attention to detail, and the ability to stay composed during busy periods.",
  },
  {
    id: "",
    slug: "lash-and-brow-technician",
    title: "Lash and Brow Technician",
    category: "Beauty & Wellness",
    department: "Beauty & Wellness",
    location: "Lagos, Nigeria",
    employmentType: "Full-time / Contract",
    experienceLevel: "Experienced",
    summary: "Provide skilled lash and brow services with attention to detail and client comfort.",
    description:
      "Beryl is recruiting experienced Lash and Brow Technicians for partner salons and spa clients. You will deliver precise, hygienic treatments and build a loyal client base through excellent service.",
    responsibilities:
      "Consult with clients, perform lash extensions and brow treatments, maintain hygiene and tool sterilisation, recommend aftercare, and manage your appointment schedule.",
    requirements:
      "Proven lash and brow experience, a portfolio or references, certification where available, and a gentle, professional approach with clients.",
  },
  {
    id: "",
    slug: "seasoned-braider",
    title: "Seasoned Braider",
    category: "Beauty & Wellness",
    department: "Beauty & Wellness",
    location: "Lagos, Nigeria",
    employmentType: "Full-time / Contract",
    experienceLevel: "Experienced",
    summary: "Deliver high-quality braiding services for clients in a professional salon setting.",
    description:
      "We are looking for seasoned braiders who take pride in neat, durable work and a warm client experience. You will work with a professional salon team and a steady flow of clients.",
    responsibilities:
      "Consult on styles, braid and style hair to a high standard, maintain a comfortable and hygienic station, manage time well, and support salon client care.",
    requirements:
      "Strong braiding portfolio, at least two years of experience, reliability, and excellent client manner.",
  },
  {
    id: "",
    slug: "digital-marketing-manager",
    title: "Digital Marketing Manager",
    category: "Corporate & Professional",
    department: "Marketing",
    location: "Lagos, Nigeria (hybrid)",
    employmentType: "Full-time",
    experienceLevel: "Manager",
    summary: "Lead digital marketing efforts to grow Beryl's reach and connect with clients and candidates.",
    description:
      "Beryl Technology Ltd. is looking for a Digital Marketing Manager to own our digital presence. You will shape campaigns, tell the Beryl story, and help the right clients and candidates find us.",
    responsibilities:
      "Plan and run digital campaigns, manage social channels and content calendars, analyse performance, coordinate with creatives and videographers, and report on growth.",
    requirements:
      "Experience managing digital campaigns and social channels, strong writing and analytics skills, comfort with paid media, and a thoughtful, brand-safe approach.",
  },
  {
    id: "",
    slug: "personal-assistant-house-supervisor",
    title: "Personal Assistant / House Supervisor",
    category: "Household Support",
    department: "Household Support",
    location: "Lagos, Nigeria",
    employmentType: "Full-time",
    experienceLevel: "Experienced",
    summary: "Provide trusted household support and supervision with discretion and reliability.",
    description:
      "We are placing a discreet, experienced Personal Assistant / House Supervisor with a private household. You will keep the home running smoothly, coordinate other staff, and support the family with day-to-day administration.",
    responsibilities:
      "Coordinate household schedules and staff, manage supplies and vendors, support family administration, oversee cleanliness and presentation, and handle sensitive matters with discretion.",
    requirements:
      "Prior household or executive support experience, strong references, excellent discretion, organisation, and reliability.",
  },
  {
    id: "",
    slug: "female-videographer",
    title: "Female Videographer",
    category: "Corporate & Professional",
    department: "Creative",
    location: "Lagos, Nigeria",
    employmentType: "Full-time / Contract",
    experienceLevel: "Mid-level",
    summary: "Create engaging video content that tells the Beryl story across platforms.",
    description:
      "Beryl is hiring a Female Videographer to capture the people and stories behind our work. You will film, edit, and deliver short-form and brand content for digital channels.",
    responsibilities:
      "Plan shoots, film interviews and brand moments, edit short-form video, manage lighting and audio, organise footage, and collaborate with marketing.",
    requirements:
      "A showreel or portfolio, confident camera and editing skills, reliable equipment, and the ability to work sensitively with clients and candidates.",
  },
];

function fromRow(row: Record<string, unknown>): PublicJob {
  const title = String(row.title || "Open role");
  return {
    id: String(row.id || ""),
    slug: slugify(title),
    title,
    category: (row.category as string | null) ?? null,
    department: (row.department as string | null) ?? null,
    location: (row.location as string | null) ?? null,
    employmentType: (row.employment_type as string | null) ?? null,
    experienceLevel: (row.experience_level as string | null) ?? null,
    summary: (row.summary as string | null) ?? null,
    description: (row.description as string | null) ?? null,
    responsibilities: (row.responsibilities as string | null) ?? null,
    requirements: (row.requirements as string | null) ?? null,
    salaryMin: row.salary_min == null ? null : Number(row.salary_min),
    salaryMax: row.salary_max == null ? null : Number(row.salary_max),
    salaryCurrency: (row.salary_currency as string | null) ?? null,
    salaryPublic: row.salary_public == null ? null : Boolean(row.salary_public),
    vacancies: row.vacancies == null ? null : Number(row.vacancies),
    deadline: (row.deadline as string | null) ?? null,
  };
}

const JOB_COLUMNS =
  "id,title,category,department,location,employment_type,experience_level,summary,description,responsibilities,requirements,salary_min,salary_max,salary_currency,salary_public,vacancies,deadline";

export async function listPublicJobs(): Promise<PublicJob[]> {
  if (!isSupabaseAdminConfigured()) return FALLBACK_JOBS;
  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    const { data, error } = await admin
      .from("job_positions")
      .select(JOB_COLUMNS)
      .eq("organization_id", orgId)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error || !data || data.length === 0) return FALLBACK_JOBS;
    return data.map((j) => fromRow(j as Record<string, unknown>));
  } catch {
    return FALLBACK_JOBS;
  }
}

export async function getPublicJob(idOrSlug: string): Promise<PublicJob | null> {
  const decoded = decodeURIComponent(idOrSlug);
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(decoded);

  if (isUuid && isSupabaseAdminConfigured()) {
    try {
      const admin = createAdminClient();
      const orgId = await getOrgId(admin);
      const { data, error } = await admin
        .from("job_positions")
        .select(JOB_COLUMNS)
        .eq("organization_id", orgId)
        .eq("id", decoded)
        .eq("status", "published")
        .maybeSingle();
      if (!error && data) return fromRow(data as Record<string, unknown>);
    } catch {
      // fall through to the brand fallback
    }
  }

  return FALLBACK_JOBS.find((job) => job.slug === decoded || job.id === decoded) ?? null;
}
