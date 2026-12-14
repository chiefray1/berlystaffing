import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#e6e0d8] bg-[#f6f2ec]">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.2fr_0.6fr_0.8fr]">
        <div>
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold tracking-wide text-[#2f5d57]">
              BTL
            </div>
            <div>
              <div className="font-display text-[1.6rem] leading-none text-[#243332]">{siteConfig.name}</div>
            </div>
          </Link>
          <p className="mt-5 max-w-sm text-[15px] leading-7 text-[#667472]">
            Empowering homes and corporate communities.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#31403e] uppercase">Explore</h3>
          <ul className="mt-4 space-y-3 text-[15px] text-[#5f6d6a]">
            <li><Link className="muted-link" href="/services">Staffing services</Link></li>
            <li><Link className="muted-link" href="/services/household-staffing">Household support</Link></li>
            <li><Link className="muted-link" href="/services/beauty-wellness-staffing">Beauty &amp; wellness</Link></li>
            <li><Link className="muted-link" href="/services/corporate-staffing">Professional roles</Link></li>
            <li><Link className="muted-link" href="/staffing-request">Request staff</Link></li>
            <li><Link className="muted-link" href="/careers">Careers</Link></li>
            <li><Link className="muted-link" href="/jobs">Jobs</Link></li>
            <li><Link className="muted-link" href="/contact">Contact</Link></li>
            <li><Link className="muted-link" href="/about">About Beryl</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-[0.08em] text-[#31403e] uppercase">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-[15px] text-[#5f6d6a]">
            <li>
              <a className="muted-link inline-flex items-center gap-2" href={siteConfig.phoneHref}>
                <Phone className="h-4 w-4 text-[#6b8480]" /> {siteConfig.phone}
              </a>
            </li>
            <li>
              <a className="muted-link inline-flex items-center gap-2" href={siteConfig.emailHref}>
                <Mail className="h-4 w-4 text-[#6b8480]" /> {siteConfig.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#e2dbd2]">
        <div className="container-shell flex flex-col gap-3 py-5 text-sm text-[#72807d] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {siteConfig.name}.</p>
          <div className="flex flex-wrap gap-5">
            <Link className="muted-link" href="/candidate-portal">Candidate portal</Link>
            <Link className="muted-link" href="/client-portal">Client portal</Link>
            <Link className="muted-link" href="/employee-portal">Employee portal</Link>
            <Link className="muted-link" href="/privacy">Privacy Policy</Link>
            <Link className="muted-link" href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
