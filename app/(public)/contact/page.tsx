import type { Metadata } from "next";
import { ContactForm } from "@/components/website/contact-form";
import { siteConfig } from "@/lib/site";
import { Phone, Mail, MessageCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Beryl Technology Ltd. about domestic staffing services or current job opportunities.",
};

export default function ContactPage() {
  return (
    <>
      <section className="border-b border-[#d8dfe7] bg-[#e7effb]">
        <div className="container-shell py-16 lg:py-20">
          <p className="section-kicker">Contact</p>
          <h1 className="font-display text-[clamp(2.4rem,5.5vw,4.2rem)] leading-[1.06] tracking-[-0.03em] text-[#0a1628]">Let&rsquo;s talk with Beryl.</h1>
          <p className="mt-6 max-w-[640px] text-[18px] leading-8 text-[#556175]">
            Reach out about domestic staffing services, corporate needs, or joining our team.
          </p>
        </div>
      </section>

      <section className="section-pad bg-[#f9fbfe]">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="section-kicker">Beryl Technology Ltd.</p>
            <h2 className="section-title">Get in touch</h2>
            <p className="section-lead mt-5">Empowering homes and corporate communities.</p>

            <div className="mt-10 space-y-5">
              <a href={siteConfig.phoneHref} className="surface flex items-start gap-4 p-5 transition-colors hover:bg-[#f9fbfe]">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#e7effb] text-[#0c2a6c]"><Phone className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-medium text-[#556175]">Phone</p>
                  <p className="mt-1 text-[17px] font-medium text-[#0a1628]">{siteConfig.phone}</p>
                </div>
              </a>
              <a href={siteConfig.emailHref} className="surface flex items-start gap-4 p-5 transition-colors hover:bg-[#f9fbfe]">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#e7effb] text-[#0c2a6c]"><Mail className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-medium text-[#556175]">Email</p>
                  <p className="mt-1 text-[17px] font-medium text-[#0a1628] break-all">{siteConfig.email}</p>
                </div>
              </a>
              <a href={siteConfig.socials.whatsapp} target="_blank" rel="noopener noreferrer" className="surface flex items-start gap-4 p-5 transition-colors hover:bg-[#f9fbfe]">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#e7effb] text-[#0c2a6c]"><MessageCircle className="h-5 w-5" /></span>
                <div>
                  <p className="text-sm font-medium text-[#556175]">WhatsApp</p>
                  <p className="mt-1 text-[17px] font-medium text-[#0a1628]">Chat with Beryl</p>
                </div>
              </a>
            </div>

            <div className="mt-10 rounded-2xl bg-[#e7effc] p-6">
              <h3 className="font-display text-[1.6rem] text-[#0a1628]">Interested in a current opening?</h3>
              <p className="mt-2 text-[15px] leading-7 text-[#556175]">Explore careers with Beryl Technology Ltd.</p>
              <Button asChild variant="outline" className="mt-5 bg-transparent">
                <Link href="/careers">See open roles <ArrowRight className="h-4 w-4" /></Link>
              </Button>
            </div>
          </div>

          <div className="surface p-6 md:p-8">
            <h2 className="font-display text-[1.8rem] text-[#0a1628]">Send us a message</h2>
            <p className="mt-2 text-[15px] leading-7 text-[#556175]">Share a few details and we&rsquo;ll get back to you.</p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
