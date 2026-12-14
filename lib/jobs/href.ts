/**
 * Client-safe job URL helpers. No server-only imports so this module can be
 * used from client components and server components alike.
 */
export type JobRef = { id: string; slug: string };

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function jobHref(job: JobRef) {
  return `/jobs/${job.id || job.slug}`;
}
