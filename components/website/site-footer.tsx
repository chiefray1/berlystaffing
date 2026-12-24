import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[#d8dfe7] bg-[#fdfeff]">
      <div className="mx-auto grid max-w-7xl gap-9 px-5 py-10 sm:px-7 md:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-[#0a1628]">
            <span className="flex size-9 items-center justify-center rounded-md bg-[#0c2a6c] text-xs font-bold tracking-widest text-[#fafcfe]">
              B<span className="text-[#f22c2d]">T</span>L
            </span>
            {siteConfig.name}
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-[#556175]">
            Empowering homes and corporate communities.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-[#0a1628]">Explore</h2>
          <nav aria-label="Footer navigation" className="mt-3 flex flex-col items-start gap-2.5">
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/services">Staffing services</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/services/domestic-staff-training">Training &amp; certification</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/clients">Clients</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/clients/register">Client registration</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/staff/register">Staff registration</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/careers">Careers</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/jobs">Jobs</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/contact">Contact</Link>
            <Link className="text-sm text-[#556175] transition-colors hover:text-[#0a1628]" href="/staffing-request">Request staff</Link>
          </nav>
        </div>

        <div>
          <h2 className="text-sm font-bold text-[#0a1628]">Get in touch</h2>
          <div className="mt-3 flex flex-col items-start gap-3">
            <a href={siteConfig.phoneHref} className="inline-flex items-center gap-2 text-sm text-[#556175] transition-colors hover:text-[#0a1628]">
              <Phone className="size-4 text-[#f22c2d]" /> {siteConfig.phone}
            </a>
            <a href={siteConfig.emailHref} className="inline-flex items-center gap-2 break-all text-sm text-[#556175] transition-colors hover:text-[#0a1628]">
              <Mail className="size-4 shrink-0 text-[#f22c2d]" /> {siteConfig.email}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#d8dfe7]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-4 text-xs text-[#556175] sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-10">
          <p>© {new Date().getFullYear()} {siteConfig.name}.</p>
          <div className="flex flex-wrap gap-4">
            <Link className="hover:text-[#0a1628]" href="/about">About</Link>
            <Link className="hover:text-[#0a1628]" href="/admin">Admin</Link>
            <Link className="hover:text-[#0a1628]" href="/candidate-portal">Candidate portal</Link>
            <Link className="hover:text-[#0a1628]" href="/client-portal">Client portal</Link>
            <Link className="hover:text-[#0a1628]" href="/employee-portal">Employee portal</Link>
            <Link className="hover:text-[#0a1628]" href="/privacy">Privacy</Link>
            <Link className="hover:text-[#0a1628]" href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
