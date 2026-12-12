"use client";

import { createContext, useContext } from "react";

export type DashboardUser = { id: string; email: string | null; fullName: string | null; roles: string[] } | null;
const Ctx = createContext<DashboardUser>(null);
export function useDashboardUser() { return useContext(Ctx); }
export function DashboardSessionProvider({ user, children }: { user: DashboardUser; children: React.ReactNode }) {
  return <Ctx.Provider value={user}>{children}</Ctx.Provider>;
}
