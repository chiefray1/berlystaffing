import type { Metadata } from "next";
import Link from "next/link";
import { ClientRegistrationFlow } from "@/components/website/client-registration-flow";
import { CLIENT_SOP_REFERENCE } from "@/lib/content/client-sop";
import { todayIso } from "@/lib/content/client-registration";

export const metadata: Metadata = {
  title: "Client Registration",
  description:
    "Read the Beryl Technology Ltd Client Standard Operating Procedure and complete the Client Registration Form.",
};

export const dynamic = "force-dynamic";

export default function ClientRegisterPage() {
  const today = todayIso();

  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#0c2a6c]">
        <div className="container-shell py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-[#fafcfe]/75">
            <Link href="/clients" className="underline-offset-4 hover:underline">
              Clients
            </Link>{" "}
            <span aria-hidden="true">/</span> Client registration
          </nav>
          <p className="section-kicker mt-5">Client registration</p>
          <h1 className="max-w-3xl font-display text-3xl leading-tight sm:text-4xl md:text-5xl">
            Read the SOP. Agree to it. Then register.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[#fafcfe]/85">
            Step 1 shows the full Client Standard Operating Procedure (Ref: {CLIENT_SOP_REFERENCE}).
            Once you have read it and ticked the agreement box, the Client Registration Form will
            appear for you to complete.
          </p>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell">
          <ClientRegistrationFlow today={today} />
        </div>
      </section>
    </>
  );
}
