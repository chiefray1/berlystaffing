import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getOrgId } from "./store";

export type PublicJob = {
  id: string;
  title: string;
  location?: string | null;
  employmentType?: string | null;
  summary?: string | null;
};

const FALLBACK_JOBS: PublicJob[] = [
  { id: "", title: "Spa Coordinator" },
  { id: "", title: "Salon Coordinator" },
  { id: "", title: "Lash and Brow Technician" },
  { id: "", title: "Seasoned Braider" },
  { id: "", title: "Digital Marketing Manager" },
  { id: "", title: "Personal Assistant / House Supervisor" },
  { id: "", title: "Female Videographer" },
];

export async function listPublicJobs(): Promise<PublicJob[]> {
  if (!isSupabaseAdminConfigured()) return FALLBACK_JOBS;
  try {
    const admin = createAdminClient();
    const orgId = await getOrgId(admin);
    const { data, error } = await admin
      .from("job_positions")
      .select("id,title,location,employment_type,summary")
      .eq("organization_id", orgId)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error || !data || data.length === 0) return FALLBACK_JOBS;
    return data.map((j) => ({
      id: String(j.id),
      title: String(j.title),
      location: j.location as string | null,
      employmentType: (j.employment_type as string | null) ?? null,
      summary: j.summary as string | null,
    }));
  } catch {
    return FALLBACK_JOBS;
  }
}
