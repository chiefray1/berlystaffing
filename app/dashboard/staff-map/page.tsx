import StaffMapClient from "@/components/dashboard/staff-map-client";

export const metadata = { title: "Staff location map" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ manager?: string }>;
}) {
  const sp = await searchParams;
  return <StaffMapClient initialManagerId={typeof sp.manager === "string" ? sp.manager : ""} />;
}
