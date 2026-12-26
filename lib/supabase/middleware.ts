import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const STAFF_ROLES = ["super_admin", "admin", "recruitment_manager", "hr_manager", "recruitment_officer"];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // If Supabase isn't configured, allow the app to run (public site + local form fallback).
  // This keeps the platform usable in dev/demo mode; production must configure Supabase.
  if (!url || !key) return supabaseResponse;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const protectedPrefixes = ["/dashboard", "/admin", "/managers", "/maangers", "/candidate-portal", "/employee-portal", "/staff-portal", "/client-portal"];
  const isProtected = protectedPrefixes.some((p) => path === p || path.startsWith(p + "/"));

  if (isProtected && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.search = "";
    redirectUrl.searchParams.set("next", path);
    return NextResponse.redirect(redirectUrl);
  }

  if (user && isProtected) {
    let roles: string[] = [];
    try {
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
      roles = (data ?? []).map((r: { role: string }) => r.role);
    } catch {
      roles = [];
    }

    const isStaff = roles.some((r) => STAFF_ROLES.includes(r));
    const isManager = roles.includes("manager");
    const isClient = roles.includes("client");
    const isEmployee = roles.includes("employee");

    const redirectTo = (target: string) => {
      const next = request.nextUrl.clone();
      next.pathname = target;
      next.search = "";
      return NextResponse.redirect(next);
    };

    const isManagerPortal = path === "/managers" || path.startsWith("/managers/") || path === "/maangers" || path.startsWith("/maangers/");
    if (isManagerPortal && !isManager) {
      return redirectTo(isStaff ? "/dashboard/managers" : isClient ? "/client-portal" : isEmployee ? "/staff-portal" : "/");
    }

    if (path === "/dashboard" || path.startsWith("/dashboard/")) {
      if (isManager && !isStaff) return redirectTo("/managers");
      if (!isStaff) return redirectTo(isClient ? "/client-portal" : isEmployee ? "/staff-portal" : "/");
    }

    if (path === "/admin" || path.startsWith("/admin/")) {
      if (isManager && !isStaff) return redirectTo("/managers");
      if (!isStaff) return redirectTo(isClient ? "/client-portal" : isEmployee ? "/staff-portal" : "/");
    }

    if (path === "/client-portal" && !isClient && !isStaff) {
      return redirectTo(isEmployee ? "/staff-portal" : isManager ? "/managers" : "/");
    }

    if (path === "/employee-portal" && !isEmployee && !isStaff) {
      return redirectTo(isClient ? "/client-portal" : isManager ? "/managers" : "/");
    }

    if (path === "/staff-portal" && !isEmployee) {
      if (isStaff) return redirectTo("/dashboard");
      if (isClient) return redirectTo("/client-portal");
      if (isManager) return redirectTo("/managers");
      return redirectTo("/");
    }
  }

  // If logged in and visiting auth pages, send to the right home
  const authPaths = ["/login", "/register"];
  if (user && authPaths.some((p) => path === p)) {
    const next = request.nextUrl.searchParams.get("next");
    const dest = request.nextUrl.clone();
    dest.pathname = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
    dest.search = "";
    return NextResponse.redirect(dest);
  }

  return supabaseResponse;
}
