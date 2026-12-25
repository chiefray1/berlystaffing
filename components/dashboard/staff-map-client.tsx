"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { StaffLocationMap } from "@/components/maps/staff-location-map";
import {
  isActiveAssignmentStatus,
  normalizeAdminAssignments,
  staffHasAssignedCoords,
  staffHasCurrentCoords,
  type MapStaffLocation,
} from "@/lib/maps/staff-locations";
import {
  AlertCircle,
  Clock3,
  MapPinned,
  Navigation,
  RefreshCw,
  UserRoundCog,
  Users,
} from "lucide-react";

type Manager = {
  id: string;
  fullName: string | null;
  email: string | null;
  isActive: boolean;
};

const ASSIGNMENT_STATUSES = [
  { value: "active", label: "Active" },
  { value: "on_duty", label: "On duty" },
  { value: "off_duty", label: "Off duty" },
  { value: "on_leave", label: "On leave" },
  { value: "completed", label: "Completed" },
];

const selectClass =
  "flex h-10 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function fmtTimestamp(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function StaffMapClient({
  initialManagerId = "",
}: {
  initialManagerId?: string;
}) {
  const [configured, setConfigured] = useState(true);
  const [managers, setManagers] = useState<Manager[]>([]);
  const [assignments, setAssignments] = useState<MapStaffLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [managerFilter, setManagerFilter] = useState(initialManagerId || "all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const initialLoadRef = useRef(true);

  const load = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    setError("");
    try {
      const res = await fetch("/api/admin/managers", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not load staff locations.");
      setConfigured(json.configured !== false);
      setManagers(
        Array.isArray(json.managers)
          ? json.managers.map((m: Record<string, unknown>) => ({
              id: String(m.id || ""),
              fullName: (m.fullName as string | null) ?? null,
              email: (m.email as string | null) ?? null,
              isActive: m.isActive !== false,
            }))
          : [],
      );
      setAssignments(normalizeAdminAssignments(Array.isArray(json.assignments) ? json.assignments : []));
      setLastUpdated(new Date().toISOString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load staff locations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoadRef.current) return;
    initialLoadRef.current = false;
    void (async () => {
      await load();
    })();
  }, [load]);

  // Refresh live locations while the map page is open.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(true);
    }, 45000);
    return () => window.clearInterval(timer);
  }, [load]);

  const activeManagers = useMemo(() => managers.filter((m) => m.isActive), [managers]);

  // Fall back to all managers if a ?manager= id is no longer valid once loaded.
  const effectiveManagerFilter =
    loading || managerFilter === "all" || managers.some((m) => m.id === managerFilter)
      ? managerFilter
      : "all";

  const filteredStaff = useMemo(
    () =>
      assignments.filter((item) => {
        const managerOk = effectiveManagerFilter === "all" || item.managerId === effectiveManagerFilter;
        const statusOk = statusFilter === "all" || String(item.status || "active") === statusFilter;
        return managerOk && statusOk;
      }),
    [assignments, effectiveManagerFilter, statusFilter],
  );

  const stats = useMemo(() => {
    const active = assignments.filter((item) => isActiveAssignmentStatus(item.status));
    return {
      activeAssignments: active.length,
      located: active.filter(staffHasCurrentCoords).length,
      assignedCoords: assignments.filter(staffHasAssignedCoords).length,
    };
  }, [assignments]);

  const selectedManager = managers.find((m) => m.id === effectiveManagerFilter);
  const mapTitle =
    effectiveManagerFilter === "all"
      ? "All staff locations"
      : `${selectedManager?.fullName || selectedManager?.email || "Manager"} — team map`;

  return (
    <DashboardShell
      title="Staff location map"
      description="See every deployed staff member's assigned location and the current location last recorded by their manager, all on one live map."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/managers">
              <UserRoundCog className="h-4 w-4" /> Managers &amp; assignments
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => void load(true)} disabled={refreshing || loading}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {!configured && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-900">
            <AlertCircle className="mt-1 h-4 w-4 flex-none" />
            <span>
              Supabase is not configured on this deployment, so live staff locations cannot be loaded.
            </span>
          </div>
        )}
        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-none" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            icon={<UserRoundCog className="h-4 w-4" />}
            label="Managers"
            value={managers.length}
            hint={`${activeManagers.length} active`}
          />
          <StatCard
            icon={<Users className="h-4 w-4" />}
            label="Active assignments"
            value={stats.activeAssignments}
            hint={`${assignments.length} assignments in total`}
          />
          <StatCard
            icon={<Navigation className="h-4 w-4" />}
            label="Currently located"
            value={stats.located}
            hint="Active staff with current map coordinates"
          />
          <StatCard
            icon={<MapPinned className="h-4 w-4" />}
            label="Assigned with coords"
            value={stats.assignedCoords}
            hint={`Map updated ${fmtTimestamp(lastUpdated)}`}
          />
        </div>

        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1 space-y-1.5 sm:max-w-xs">
              <label htmlFor="map-manager-filter" className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
                Manager
              </label>
              <select
                id="map-manager-filter"
                className={selectClass}
                value={effectiveManagerFilter}
                onChange={(event) => setManagerFilter(event.target.value)}
              >
                <option value="all">All managers</option>
                {managers.map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.fullName || manager.email || "Manager"}
                    {manager.isActive ? "" : " (inactive)"}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-[170px] flex-1 space-y-1.5 sm:max-w-[220px]">
              <label htmlFor="map-status-filter" className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">
                Assignment status
              </label>
              <select
                id="map-status-filter"
                className={selectClass}
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All statuses</option>
                {ASSIGNMENT_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="ml-auto flex items-center gap-2 pb-1 text-xs text-[#7a8683]">
              <Clock3 className="h-3.5 w-3.5" />
              <span>
                Showing <span className="font-semibold text-[#31403e]">{filteredStaff.length}</span> of{" "}
                {assignments.length} staff
                {lastUpdated ? ` · updated ${fmtTimestamp(lastUpdated)}` : ""}
              </span>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="flex h-[440px] items-center justify-center rounded-2xl border border-[#e6e0d8] bg-white text-sm text-[#7a8683]">
            <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Loading staff locations...
          </div>
        ) : (
          <StaffLocationMap
            staff={filteredStaff}
            title={mapTitle}
            subtitle="Teal pins mark assigned (deployed) locations. Amber pulses mark the latest current location recorded by a manager, with dashed lines connecting the two."
            height={620}
            showManager
            emptyMessage={
              assignments.length === 0
                ? "No staff have been assigned to managers yet. Open Managers & assignments to assign staff to a manager with their assigned location."
                : "No staff match the selected manager and status filters."
            }
          />
        )}

        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-5 text-sm leading-7 text-[#5f6d6a]">
          <h2 className="font-display text-xl text-[#243332]">How staff get onto the map</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <span className="font-medium text-[#31403e]">Assigned / deployed location</span> — set by the
              superadmin when assigning a staff member to a manager on{" "}
              <Link href="/dashboard/managers" className="font-medium text-[#2f5d57] hover:underline">
                Managers &amp; assignments
              </Link>
              . Add optional latitude and longitude so the location can be plotted.
            </li>
            <li>
              <span className="font-medium text-[#31403e]">Current location</span> — recorded by the manager
              from the staff card or Map tab at{" "}
              <Link href="/managers" className="font-medium text-[#2f5d57] hover:underline">
                /managers
              </Link>{" "}
              using GPS capture or manual coordinates.
            </li>
            <li>
              Staff listed as &ldquo;No coordinates&rdquo; still show their location descriptions, but a text
              label alone cannot be placed on the map until coordinates are recorded.
            </li>
          </ul>
        </section>
      </div>
    </DashboardShell>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
      <div className="flex items-center gap-2 text-[#2f5d57]">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7a8683]">{label}</span>
      </div>
      <div className="mt-3 font-display text-3xl text-[#243332]">{value}</div>
      <p className="mt-1 text-xs leading-5 text-[#7a8683]">{hint}</p>
    </div>
  );
}
