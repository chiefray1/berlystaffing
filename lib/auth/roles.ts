export const APP_ROLES = [
  "super_admin",
  "admin",
  "recruitment_manager",
  "hr_manager",
  "recruitment_officer",
  "manager",
  "client",
  "employee",
] as const;

export type AppRole = (typeof APP_ROLES)[number];

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: "Super Administrator",
  admin: "Administrator",
  recruitment_manager: "Recruitment Manager",
  hr_manager: "HR Manager",
  recruitment_officer: "Recruitment Officer",
  manager: "Manager (Field Operations)",
  client: "Client / Organisation",
  employee: "Employee",
};

export function hasRole(userRoles: string[], allowed: AppRole[]) {
  if (userRoles.includes("super_admin")) return true;
  return allowed.some((r) => userRoles.includes(r));
}
