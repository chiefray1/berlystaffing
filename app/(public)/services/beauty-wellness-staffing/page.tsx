import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Beauty & Wellness Staffing",
  description: "Beryl supports beauty and wellness businesses with skilled professionals, from spa and salon coordinators to lash and brow technicians and seasoned br",
};

const roles = ["Spa coordinators","Salon coordinators","Lash and brow technicians","Professional braiders","Beauty therapists and wellness support","Other beauty and wellness professionals"];
const whoFor = [{"title":"Salons and spas","text":"Beauty businesses looking for skilled, client-ready professionals."},{"title":"Growing wellness brands","text":"Teams that need dependable coordinators and specialists as they grow."},{"title":"Beauty professionals","text":"Talented practitioners looking for their next opportunity with a reputable team."}];

export default function Page() {
  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="section-kicker">Beauty & wellness</p>
            <h1 className="section-title max-w-[620px]">Skill that helps people shine.</h1>
            <p className="section-lead mt-6">Beryl supports beauty and wellness businesses with skilled professionals, from spa and salon coordinators to lash and brow technicians and seasoned braiders.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg"><Link href="/staff/register">Register as staff</Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/careers">View beauty roles</Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/staffing-request">Request staff</Link></Button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[24px] border border-[#d8dfe7]">
            <div className="relative aspect-[4/4.2]">
              <Image src="/images/beauty-wellness.jpg" alt="Beauty & Wellness Staffing" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-kicker">Roles we support</p>
            <h2 className="section-title">The kind of people we place.</h2>
            <p className="section-lead mt-6">Every role is approached with care for the person doing the work and the people they support.</p>
            <ul className="mt-8 space-y-4">
              {roles.map((r) => (
                <li key={r} className="flex gap-3 text-[15px] leading-7 text-[#556175]">
                  <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-[#0c2a6c]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="surface p-8 md:p-10">
            <p className="section-kicker">Who this is for</p>
            <div className="mt-2 space-y-6">
              {whoFor.map((item) => (
                <div key={item.title}>
                  <h3 className="text-[1.1rem] font-semibold text-[#0a1628]">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-7 text-[#556175]">{item.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 border-t border-[#d8dfe7] pt-6">
              <p className="text-[15px] leading-7 text-[#556175]">Need something specific? Beryl can discuss role requirements and tailor the search to your needs.</p>
              <Button asChild className="mt-5"><Link href="/contact">Talk to Beryl</Link></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#d8dfe7] bg-[#e7effc]">
        <div className="container-shell flex flex-col items-start justify-between gap-8 py-16 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-[#0a1628]">Ready to take the next step?</h2>
            <p className="mt-3 text-[17px] leading-8 text-[#556175]">Tell us what you need, or register as staff and explore current openings.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/staff/register">Register as staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/staffing-request">Request staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/careers">See open roles</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
