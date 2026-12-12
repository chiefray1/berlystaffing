import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Household Staffing",
  description: "Beryl connects households with dependable people for home-focused support, including personal assistants, house supervisors, and domestic support pers",
};

const roles = ["Personal assistants","House supervisors","Domestic support personnel","Nannies and child-care support (as required)","Home cooks and kitchen support","Other household roles tailored to your needs"];
const whoFor = [{"title":"Busy households","text":"Families and individuals who need reliable, trustworthy day-to-day support at home."},{"title":"Homes needing supervision","text":"Households looking for an experienced house supervisor to coordinate home operations."},{"title":"Private clients","text":"Clients who value discretion, professionalism, and a good personal fit."}];

export default function Page() {
  return (
    <>
      <section className="border-b border-[#e8e2da] bg-[#f4efea]">
        <div className="container-shell grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="section-kicker">For homes</p>
            <h1 className="section-title max-w-[620px]">Support for the everyday.</h1>
            <p className="section-lead mt-6">Beryl connects households with dependable people for home-focused support, including personal assistants, house supervisors, and domestic support personnel.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="lg"><Link href="/jobs#client-request">Ask about home staffing</Link></Button>
              <Button asChild variant="outline" size="lg"><Link href="/services">See all services</Link></Button>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[24px] border border-[#e6e0d8]">
            <div className="relative aspect-[4/4.2]">
              <Image src="https://beryl-home-and-careers.lovable.app/assets/beryl-home-staffing-AMB84wjQ.jpg" alt="Household Staffing" fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad bg-[#fbf8f4]">
        <div className="container-shell grid gap-12 lg:grid-cols-2">
          <div>
            <p className="section-kicker">Roles we support</p>
            <h2 className="section-title">The kind of people we place.</h2>
            <p className="section-lead mt-6">Every role is approached with care for the person doing the work and the people they support.</p>
            <ul className="mt-8 space-y-4">
              {roles.map((r) => (
                <li key={r} className="flex gap-3 text-[15px] leading-7 text-[#556564]">
                  <CheckCircle2 className="mt-1 h-5 w-5 flex-none text-[#4f7a73]" />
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
                  <h3 className="text-[1.1rem] font-semibold text-[#243332]">{item.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-7 text-[#667472]">{item.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 border-t border-[#e8e2da] pt-6">
              <p className="text-[15px] leading-7 text-[#5f6d6a]">Need something specific? Beryl can discuss role requirements and tailor the search to your needs.</p>
              <Button asChild className="mt-5"><Link href="/contact">Talk to Beryl</Link></Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#e8e2da] bg-[#efe9e1]">
        <div className="container-shell flex flex-col items-start justify-between gap-8 py-16 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-[#223332]">Ready to take the next step?</h2>
            <p className="mt-3 text-[17px] leading-8 text-[#5f6d6a]">Tell us what you need, or explore current openings.</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg"><Link href="/jobs#client-request">Request staff</Link></Button>
            <Button asChild variant="outline" size="lg" className="bg-transparent"><Link href="/careers">See open roles</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
