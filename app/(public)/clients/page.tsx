import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  FileText,
  Phone,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CLIENT_SOP_REFERENCE, clientsStatutoryFees } from "@/lib/content/client-sop";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Clients",
  description:
    "Read the Beryl Technology Ltd Client Standard Operating Procedure and complete the Client Registration Form.",
};

const steps = [
  {
    icon: FileText,
    title: "Read the Client SOP",
    text: "Open the Client Registration Form and the Standard Operating Procedure (SOP) for Clients is shown first, in full.",
  },
  {
    icon: CheckCircle2,
    title: "Tick to agree",
    text: "Once you have read the SOP, tick the acknowledgement box to agree to the SOP and Conditions of Service.",
  },
  {
    icon: ClipboardList,
    title: "Complete the registration form",
    text: "The Client Registration Form then appears for you to fill in and submit online.",
  },
];

const sopCovers = [
  "Clients statutory fees",
  "Domestic staff training, verification and certification",
  "Staff salary structure and payment details",
  "Terms and conditions of deployment",
  "Staff replacement policy",
  "Direct staff management and staff conversion policies",
  "Domestic staff scope of job and staff preferences",
];

export default function ClientsPage() {
  return (
    <>
      <section className="relative isolate flex min-h-[480px] items-center overflow-hidden border-b border-[#d8dfe7] bg-[#0c2a6c]">
        <Image
          src="/images/hero-home-staffing.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          className="-z-20 size-full object-cover object-[25%_42%] sm:object-[62%_42%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 -z-10 bg-[#0c2a6c]/70" aria-hidden="true" />
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-7 sm:py-20 lg:px-10">
          <div className="max-w-3xl">
            <p className="section-kicker">For clients</p>
            <h1 className="mt-5 max-w-2xl font-display text-4xl leading-tight sm:text-5xl md:text-6xl">
              Domestic staffing, made stress-free.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#fafcfe]/85">
              Tell us what kind of help you need. Read our Client Standard Operating Procedure, accept
              it, and complete the Client Registration Form online.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/clients/register">
                  Register as a client <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-[#fafcfe]/50 bg-[#f9fbfe]/95 text-[#0a1628] hover:bg-white"
              >
                <Link href="/contact">Contact Beryl</Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#fafcfe]/30 pt-5 text-sm font-semibold text-[#fafcfe]/85">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-[#fafcfe]" /> SOP shown before the form
              </span>
              <a href={siteConfig.phoneHref} className="inline-flex items-center gap-2">
                <Phone className="size-4 text-[#fafcfe]" /> {siteConfig.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
          <div>
            <p className="section-kicker">Client registration</p>
            <h2 className="section-title max-w-[620px]">SOP first, then your registration form.</h2>
          </div>
          <p className="section-lead lg:justify-self-end">
            Before you register, we ask every client to read the Standard Operating Procedure (SOP)
            for Clients and agree to the Conditions of Service. The registration form opens only after
            you tick the acknowledgement box.
          </p>
        </div>

        <div className="container-shell mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article key={step.title} className="surface p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-md bg-[#e7effb] text-[#0c2a6c]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-display text-3xl text-[#b8c9e8]">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-display text-[1.45rem] leading-snug text-[#0a1628]">
                  {step.title}
                </h3>
                <p className="mt-2 text-[15px] leading-7 text-[#556175]">{step.text}</p>
              </article>
            );
          })}
        </div>

        <div className="container-shell mt-10">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px] lg:items-center">
            <div className="flex flex-col gap-5 rounded-md border border-[#d8dfe7] bg-[#e7effc] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0c2a6c]">
                  Ready when you are
                </p>
                <p className="mt-2 max-w-2xl text-[15px] leading-7 text-[#556175]">
                  The registration flow opens with the Client SOP (Ref: {CLIENT_SOP_REFERENCE}). Read it
                  through, tick the box, and the Client Registration Form will come up.
                </p>
              </div>
              <Button asChild size="lg" className="shrink-0">
                <Link href="/clients/register">
                  Register as a client <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
              <Image
                src="/images/posters/beryl-domestic-staff-poster.jpg"
                alt="Beryl Domestic Services poster: do you need a domestic staff? We can help you hire the right candidate."
                width={720}
                height={1020}
                className="h-auto w-full"
                sizes="(max-width: 1024px) 100vw, 320px"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="section-kicker">Clients statutory fees</p>
            <h2 className="section-title max-w-[480px]">Clear fees, set out in the Client SOP.</h2>
            <p className="section-lead mt-5">
              These statutory fees are taken from the Client Standard Operating Procedure (Ref:{" "}
              {CLIENT_SOP_REFERENCE}). The full SOP, including the staff salary structure and payment
              details, is shown before the registration form.
            </p>
            <div className="mt-6 rounded-md border border-[#d8dfe7] bg-[#fdfeff] p-5">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#0a1628]">
                <Wallet className="h-4 w-4 text-[#0c2a6c]" /> What the SOP covers
              </p>
              <ul className="mt-3 space-y-2">
                {sopCovers.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm leading-6 text-[#556175]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-[#0c2a6c]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="bg-[#fdfeff] text-[#556175]">
                  <tr className="border-b border-[#d8dfe7]">
                    <th scope="col" className="px-5 py-3 font-semibold">Fee</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Amount</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8dfe7]">
                  {clientsStatutoryFees.map((fee) => (
                    <tr key={fee.number} className="align-top">
                      <td className="px-5 py-4">
                        <span className="mr-2 font-semibold text-[#0c2a6c]">{fee.number}.</span>
                        <span className="font-medium text-[#0a1628]">{fee.item}</span>
                      </td>
                      <td className="px-5 py-4 text-[#0a1628]">{fee.amount}</td>
                      <td className="px-5 py-4 text-[#556175]">{fee.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#d8dfe7] bg-[#fdfeff] px-5 py-4">
              <p className="text-xs leading-5 text-[#556175]">
                Fees are payable as stated in the SOP. Registration fees are non-refundable.
              </p>
              <Link
                href="/clients/register"
                className="inline-flex items-center gap-2 text-sm font-medium text-[#0c2a6c] underline-offset-4 hover:underline"
              >
                Read the full SOP <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-10 rounded-[28px] border border-[#d8dfe7] bg-white p-8 md:p-12 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <p className="section-kicker">Start your registration</p>
            <h2 className="section-title max-w-[640px]">Let&rsquo;s find the right support for your home or organisation.</h2>
            <p className="section-lead mt-5">
              Already registered with Beryl? You can track your staffing requests in the client portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/clients/register">Register as a client</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/client-portal">Client portal</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
