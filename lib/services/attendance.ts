/**
 * Timezone-aware helpers for staff clock-in / clock-out.
 *
 * Beryl operates on West Africa Time (Africa/Lagos, UTC+1, no DST). The
 * organisation timezone can be overridden with the TIMEZONE env var.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export const ATTENDANCE_TIMEZONE = process.env.TIMEZONE || "Africa/Lagos";

export type LocalTimeStamp = {
  /** Calendar date in the organisation timezone, YYYY-MM-DD. */
  workDate: string;
  /** 24-hour time in the organisation timezone, HH:MM:SS. */
  time: string;
  /** 24-hour time without seconds, HH:MM. */
  timeShort: string;
};

export function localTimestamp(date = new Date(), timeZone = ATTENDANCE_TIMEZONE): LocalTimeStamp {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
  } catch {
    parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Lagos",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
  }
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value || "00";
  const year = get("year");
  const month = get("month");
  const day = get("day");
  const hour = get("hour") === "24" ? "00" : get("hour");
  const minute = get("minute");
  const second = get("second");
  return {
    workDate: `${year}-${month}-${day}`,
    time: `${hour}:${minute}:${second}`,
    timeShort: `${hour}:${minute}`,
  };
}

export type EmployeeRecord = {
  id: string;
  user_id?: string | null;
  employee_code?: string | null;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  job_title?: string | null;
  department?: string | null;
  work_location?: string | null;
  status?: string | null;
  hire_date?: string | null;
  [key: string]: unknown;
};

type ProfileLike = {
  id: string;
  email: string | null;
  fullName: string | null;
};

/**
 * Find the employee record belonging to the signed-in staff account, by
 * user_id first and email second. When `create` is true a minimal employee
 * record is created on first use so any staff account can clock in.
 */
export async function findEmployeeForProfile(
  admin: SupabaseClient,
  orgId: string,
  profile: ProfileLike,
  options: { create?: boolean } = {},
): Promise<EmployeeRecord | null> {
  const { data: byUser, error: userError } = await admin
    .from("employees")
    .select("*")
    .eq("organization_id", orgId)
    .eq("user_id", profile.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (userError) throw new Error(userError.message);
  if (byUser) return byUser as EmployeeRecord;

  const email = (profile.email || "").trim().toLowerCase();
  if (email) {
    const { data: rows, error: emailError } = await admin
      .from("employees")
      .select("*")
      .eq("organization_id", orgId)
      .ilike("email", email)
      .order("created_at", { ascending: true })
      .limit(5);
    if (emailError) throw new Error(emailError.message);
    const match = (rows ?? []).find(
      (row: Record<string, unknown>) => !row.user_id || String(row.user_id) === profile.id,
    ) ?? (rows ?? [])[0];
    if (match) {
      if (!match.user_id) {
        await admin
          .from("employees")
          .update({ user_id: profile.id })
          .eq("id", String(match.id))
          .eq("organization_id", orgId);
      }
      return match as EmployeeRecord;
    }
  }

  if (!options.create) return null;

  const { workDate } = localTimestamp();
  const { data: created, error: createError } = await admin
    .from("employees")
    .insert({
      organization_id: orgId,
      user_id: profile.id,
      employee_code: `BTL-EMP-${profile.id.slice(0, 6).toUpperCase()}`,
      full_name: profile.fullName || profile.email || "Staff member",
      email: profile.email || null,
      status: "active",
      hire_date: workDate,
      notes: "Staff profile created automatically from the staff portal clock-in.",
    })
    .select("*")
    .single();
  if (createError) {
    // A concurrent request may have linked/created the employee record already.
    const { data: retry } = await admin
      .from("employees")
      .select("*")
      .eq("organization_id", orgId)
      .eq("user_id", profile.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (retry) return retry as EmployeeRecord;
    throw new Error(createError.message);
  }
  return created as EmployeeRecord;
}
