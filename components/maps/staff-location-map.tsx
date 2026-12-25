"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { MapStaffLocation } from "@/lib/maps/staff-locations";

export type StaffLocationMapProps = {
  staff: readonly MapStaffLocation[];
  title?: string;
  subtitle?: string;
  height?: number;
  showManager?: boolean;
  emptyMessage?: string;
  className?: string;
  onSelectStaff?: (staff: MapStaffLocation) => void;
};

const StaffLocationMapInner = dynamic(() => import("./staff-location-map-inner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[440px] items-center justify-center rounded-2xl border border-[#e6e0d8] bg-white text-sm text-[#7a8683] lg:h-[560px]">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading map...
    </div>
  ),
});

/**
 * Browser-only Leaflet map for manager and superadmin staff tracking.
 * Loaded via next/dynamic with ssr: false because Leaflet reads `window`.
 */
export function StaffLocationMap(props: StaffLocationMapProps) {
  return <StaffLocationMapInner {...props} />;
}
