import { redirect } from "next/navigation";

// Friendly alias kept for the `/maangers` link used in shared manager invitations.
export default function Page() {
  redirect("/managers");
}
