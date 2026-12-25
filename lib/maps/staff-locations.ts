/**
 * Normalises staff assignments from the manager and superadmin APIs into a
 * single shape used by the Leaflet map and the location panel.
 */

export type MapLocationHistoryPoint = {
  lat: number;
  lng: number;
  label: string;
  recordedAt: string | null;
};

export type MapStaffLocation = {
  id: string;
  staffId: string;
  staffName: string;
  staffJobTitle: string;
  staffCode: string;
  staffPhone: string;
  staffEmail: string;
  staffStatus: string;
  managerId: string;
  managerName: string;
  managerEmail: string;
  status: string;
  assignedLocation: string;
  assignedLat: number | null;
  assignedLng: number | null;
  currentLocation: string;
  currentLat: number | null;
  currentLng: number | null;
  locationUpdatedAt: string | null;
  notes: string;
  history: MapLocationHistoryPoint[];
};

export type StaffMapPoint = {
  staff: MapStaffLocation;
  kind: "assigned" | "current";
  lat: number;
  lng: number;
};

type UnknownRecord = Record<string, unknown>;

export const DEFAULT_MAP_CENTER: [number, number] = [9.0765, 8.6753];
export const DEFAULT_MAP_ZOOM = 6;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : {};
}

function str(...values: unknown[]): string {
  for (const value of values) {
    if (value == null) continue;
    const out = String(value).trim();
    if (out) return out;
  }
  return "";
}

function coordNumber(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const n = typeof value === "number" ? value : Number(String(value).trim());
  return Number.isFinite(n) ? n : null;
}

/** Returns a lat/lng pair only when both values exist and are within range. */
export function validCoordPair(
  latRaw: unknown,
  lngRaw: unknown,
): { lat: number; lng: number } | null {
  const lat = coordNumber(latRaw);
  const lng = coordNumber(lngRaw);
  if (lat == null || lng == null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

function normalizeHistory(raw: unknown): MapLocationHistoryPoint[] {
  if (!Array.isArray(raw)) return [];
  const points: MapLocationHistoryPoint[] = [];
  for (const item of raw) {
    const entry = asRecord(item);
    const pair = validCoordPair(
      entry.latitude ?? entry.lat,
      entry.longitude ?? entry.lng,
    );
    if (!pair) continue;
    points.push({
      lat: pair.lat,
      lng: pair.lng,
      label: str(entry.locationLabel, entry.location_label),
      recordedAt: str(entry.recordedAt, entry.recorded_at) || null,
    });
  }
  return points;
}

function buildLocation(
  raw: UnknownRecord,
  staffInfo: {
    name: string;
    jobTitle: string;
    code: string;
    phone: string;
    email: string;
    status: string;
    managerName: string;
    managerEmail: string;
  },
): MapStaffLocation {
  const assigned = validCoordPair(
    raw.assignedLat ?? raw.assigned_lat,
    raw.assignedLng ?? raw.assigned_lng,
  );
  const current = validCoordPair(
    raw.currentLat ?? raw.current_lat,
    raw.currentLng ?? raw.current_lng,
  );
  return {
    id: str(raw.id),
    staffId: str(raw.staffId, raw.staff_id, staffInfo.name ? raw.staffId : ""),
    staffName: staffInfo.name || "Staff member",
    staffJobTitle: staffInfo.jobTitle,
    staffCode: staffInfo.code,
    staffPhone: staffInfo.phone,
    staffEmail: staffInfo.email,
    staffStatus: staffInfo.status,
    managerId: str(raw.managerId, raw.manager_id),
    managerName: staffInfo.managerName,
    managerEmail: staffInfo.managerEmail,
    status: str(raw.status) || "active",
    assignedLocation: str(raw.assignedLocation, raw.assigned_location),
    assignedLat: assigned?.lat ?? null,
    assignedLng: assigned?.lng ?? null,
    currentLocation: str(raw.currentLocation, raw.current_location),
    currentLat: current?.lat ?? null,
    currentLng: current?.lng ?? null,
    locationUpdatedAt: str(raw.locationUpdatedAt, raw.location_updated_at) || null,
    notes: str(raw.notes),
    history: normalizeHistory(raw.locationHistory ?? raw.location_history),
  };
}

/** Assignments returned by `GET /api/manager/staff` (nested `staff`). */
export function normalizeManagerAssignments(rows: readonly unknown[]): MapStaffLocation[] {
  return rows
    .map((raw) => asRecord(raw))
    .filter((row) => str(row.id))
    .map((row) => {
      const staff = asRecord(row.staff);
      return buildLocation(row, {
        name: str(staff.fullName, staff.full_name, staff.name),
        jobTitle: str(staff.jobTitle, staff.job_title),
        code: str(staff.employeeCode, staff.employee_code),
        phone: str(staff.phone),
        email: str(staff.email),
        status: str(staff.status),
        managerName: str(row.managerName, row.manager_name),
        managerEmail: str(row.managerEmail, row.manager_email),
      });
    });
}

/** Assignments returned by `GET /api/admin/managers` (flat enriched fields). */
export function normalizeAdminAssignments(rows: readonly unknown[]): MapStaffLocation[] {
  return rows
    .map((raw) => asRecord(raw))
    .filter((row) => str(row.id))
    .map((row) => {
      const nested = asRecord(row.staff);
      return buildLocation(row, {
        name: str(
          row.staffName,
          row.staff_name,
          nested.fullName,
          nested.full_name,
          nested.name,
        ),
        jobTitle: str(
          row.staffJobTitle,
          row.staff_job_title,
          row.staffJobTitle,
          nested.jobTitle,
          nested.job_title,
        ),
        code: str(row.staffCode, row.staff_code, nested.employeeCode, nested.employee_code),
        phone: str(row.staffPhone, row.staff_phone, nested.phone),
        email: str(row.staffEmail, row.staff_email, nested.email),
        status: str(row.staffStatus, row.staff_status, nested.status),
        managerName: str(row.managerName, row.manager_name) || "Manager",
        managerEmail: str(row.managerEmail, row.manager_email),
      });
    });
}

export function staffHasAssignedCoords(staff: MapStaffLocation): boolean {
  return staff.assignedLat != null && staff.assignedLng != null;
}

export function staffHasCurrentCoords(staff: MapStaffLocation): boolean {
  return staff.currentLat != null && staff.currentLng != null;
}

export function isActiveAssignmentStatus(status: string | null | undefined): boolean {
  return !["completed", "ended", "inactive"].includes(String(status || "active"));
}

export function getStaffMapPoints(
  staff: readonly MapStaffLocation[],
  showAssigned = true,
  showCurrent = true,
): StaffMapPoint[] {
  const points: StaffMapPoint[] = [];
  for (const item of staff) {
    if (showAssigned && staffHasAssignedCoords(item)) {
      points.push({
        staff: item,
        kind: "assigned",
        lat: item.assignedLat as number,
        lng: item.assignedLng as number,
      });
    }
    if (showCurrent && staffHasCurrentCoords(item)) {
      points.push({
        staff: item,
        kind: "current",
        lat: item.currentLat as number,
        lng: item.currentLng as number,
      });
    }
  }
  return points;
}

export function formatMapTimestamp(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function mapsSearchUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${lat.toFixed(6)},${lng.toFixed(6)}`,
  )}`;
}
