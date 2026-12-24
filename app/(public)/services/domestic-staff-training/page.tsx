import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Award, CheckCircle2, GraduationCap, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clientsStatutoryFees } from "@/lib/content/client-sop";
import {
  estateTrainingProgramme,
  trainingPathways,
  trainingProgrammePillars,
  trainingSteps,
} from "@/lib/content/domestic-staff-training";

export const metadata: Metadata = {
  title: "Domestic Staff Training, Verification & Certification",
  description:
    "Beryl trains, verifies, and certifies domestic staff before deployment, including medical tests, law enforcement background checks, and staff certification.",
};

const pillarIcons = [GraduationCap, ShieldCheck, Award] as const;

const verificationFeeItems = [
  "Medical Tests for Staff",
  "Law Enforcement Background Checks",
  "Staff Verification Exercise",
];

const verificationFees = clientsStatutoryFees.filter((fee) =>
  verificationFeeItems.includes(fee.item)
);

export default function DomesticStaffTrainingPage() {
  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="section-kicker">Training, verification & certification</p>
            <h1 className="section-title max-w-[620px]">
              Domestic staff who are trained, verified, and certified.
            </h1>
            <p className="section-lead mt-6">
              Beryl prepares domestic staff for the standards of a professional home. Every
              placement is supported by practical training, thorough verification, and clear
              certification before deployment.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/staff/register">Register as staff</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/staffing-request">Request trained staff</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/clients/register">Register as a client</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[430px] overflow-hidden rounded-[24px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-staff-academy-training.jpg"
              alt="Beryl Domestic Staff Academy poster: group domestic staff training hosted in your estate, two-day intensive with certificate awarded."
              width={719}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 40vw"
              priority
            />
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell">
          <p className="section-kicker">What the programme covers</p>
          <h2 className="section-title max-w-[680px]">
            Three steps to a trusted domestic professional.
          </h2>
          <p className="section-lead mt-5 max-w-[760px]">
            From first training session to certified deployment, each stage is designed to give
            clients confidence and give staff a clear path to professional work.
          </p>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {trainingProgrammePillars.map((pillar, index) => {
              const Icon = pillarIcons[index];
              return (
                <article key={pillar.slug} className="surface flex flex-col p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-md bg-[#e7effb] text-[#0c2a6c]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-[1.65rem] leading-snug text-[#0a1628]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-7 text-[#556175]">{pillar.summary}</p>
                  <ul className="mt-5 space-y-3 border-t border-[#d8dfe7] pt-5">
                    {pillar.points.map((point) => (
                      <li key={point} className="flex gap-2.5 text-[15px] leading-6 text-[#556175]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-[#0c2a6c]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="section-kicker">How it works</p>
            <h2 className="section-title max-w-[560px]">From registration to certified deployment.</h2>
            <ol className="mt-9 space-y-6">
              {trainingSteps.map((step) => (
                <li key={step.number} className="flex gap-5">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-md bg-[#fdfeff] text-sm font-bold text-[#0c2a6c]">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-[1.1rem] font-semibold text-[#0a1628]">{step.title}</h3>
                    <p className="mt-1.5 text-[15px] leading-7 text-[#556175]">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-6">
            <div className="surface p-7 md:p-8">
              <p className="section-kicker">Pathways we train for</p>
              <h3 className="font-display text-[1.7rem] leading-snug text-[#0a1628]">
                Skills for every room of the home.
              </h3>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {trainingPathways.map((pathway) => (
                  <li key={pathway} className="flex gap-2.5 text-[15px] leading-6 text-[#556175]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-[#0c2a6c]" />
                    <span>{pathway}</span>
                  </li>
                ))}
              </ul>
              <Button asChild className="mt-7">
                <Link href="/services">Explore staffing services</Link>
              </Button>
            </div>

            <div className="surface overflow-hidden">
              <div className="border-b border-[#d8dfe7] bg-[#fdfeff] px-6 py-5">
                <p className="section-kicker">Verification fees</p>
                <h3 className="font-display text-[1.4rem] leading-snug text-[#0a1628]">
                  Set out in the Client SOP.
                </h3>
              </div>
              <dl className="divide-y divide-[#d8dfe7]">
                {verificationFees.map((fee) => (
                  <div key={fee.item} className="flex flex-wrap items-start justify-between gap-3 px-6 py-4">
                    <div>
                      <dt className="font-medium text-[#0a1628]">
                        {fee.number}. {fee.item}
                      </dt>
                      <dd className="mt-1 text-sm leading-6 text-[#556175]">{fee.note}</dd>
                    </div>
                    <dd className="font-semibold text-[#0c2a6c]">{fee.amount}</dd>
                  </div>
                ))}
              </dl>
              <div className="border-t border-[#d8dfe7] bg-[#fdfeff] px-6 py-4">
                <Link
                  href="/clients/register"
                  className="text-sm font-medium text-[#0c2a6c] underline-offset-4 hover:underline"
                >
                  Read the full Client SOP
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad border-t border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="section-kicker">Beryl Domestic Staff Academy</p>
            <h2 className="section-title max-w-[600px]">{estateTrainingProgramme.title}</h2>
            <p className="section-lead mt-5">{estateTrainingProgramme.summary}</p>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {estateTrainingProgramme.details.map((detail) => (
                <div key={detail.label} className="surface p-5">
                  <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-[#556175]">
                    {detail.label}
                  </dt>
                  <dd className="mt-2 text-[15px] leading-7 text-[#0a1628]">{detail.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/contact">Host training in your estate</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/staff/register">Register as staff</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[400px] overflow-hidden rounded-[24px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]">
            <Image
              src="/images/posters/beryl-staff-academy-training.jpg"
              alt="Group domestic staff training hosted in your estate by Beryl Domestic Staff Academy."
              width={719}
              height={1080}
              className="h-auto w-full"
              sizes="(max-width: 1024px) 100vw, 36vw"
            />
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell flex flex-col items-start justify-between gap-8 rounded-[28px] border border-[#d8dfe7] bg-white p-8 md:p-12 lg:flex-row lg:items-center">
          <div>
            <p className="section-kicker">Trained staff, ready to work</p>
            <h2 className="section-title max-w-[640px]">
              Hire with confidence or start your certification journey.
            </h2>
            <p className="section-lead mt-5">
              Clients can request trained and verified staff for the home. Candidates can register
              with Beryl to join a training and certification pathway.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/staffing-request">Request trained staff</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/staff/register">Register as staff</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
