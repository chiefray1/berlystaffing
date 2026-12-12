import { getSessionProfile } from "@/lib/auth/session";
import { DashboardSessionProvider } from "@/components/dashboard/session-provider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await getSessionProfile();
  return <DashboardSessionProvider user={profile}>{children}</DashboardSessionProvider>;
}
