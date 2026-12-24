import { ManagerReportsClient } from "@/components/dashboard/manager-reports-client";

export const metadata = { title: "Manager reports" };

export default async function Page({ searchParams }: { searchParams: Promise<{ manager?: string }> }) {
  const sp = await searchParams;
  return <ManagerReportsClient initialManagerId={typeof sp.manager === "string" ? sp.manager : ""} />;
}
