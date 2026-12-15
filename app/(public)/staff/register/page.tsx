import type { Metadata } from "next";
import Link from "next/link";
import { StaffRegistrationFlow } from "@/components/website/staff-registration-flow";
import { todayIso } from "@/lib/content/client-registration";

export const metadata: Metadata = {
  title: "Staff Registration",
  description:
    "Register with Beryl Technology Ltd for household, beauty and wellness, and professional staffing opportunities.",
};

export const dynamic = "force-dynamic";

export default function StaffRegisterPage() {
  const today = todayIso();

  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#0c2a6c]">
        <div className="container-shell py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-[#fafcfe]/75">
            <Link href="/services" className="underline-offset-4 hover:underline">
              Staffing services
            </Link>{" "}
            <span aria-hidden="true">/</span> Staff registration
          </nav>
          <p className="section-kicker mt-5">Staff registration</p>
          <h1 className="max-w-3xl font-display text-3xl leading-tight sm:text-4xl md:text-5xl">
            Register as staff with Beryl.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#fafcfe]/85">
            Tell us about your experience and the kind of role you are looking for. Your registration
            goes straight to the Beryl recruitment team, and we will contact you using the details
            you provide when a suitable opportunity comes up.
          </p>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell">
          <StaffRegistrationFlow today={today} />
        </div>
      </section>
    </>
  );
}
