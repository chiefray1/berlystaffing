import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <section className="section-pad bg-[#f9fbfe]">
      <div className="container-shell max-w-[860px]">
        <p className="section-kicker">Legal</p>
        <h1 className="section-title">Terms and Conditions</h1>
        <p className="mt-4 text-[15px] text-[#556175]">Last updated: {new Date().getFullYear()}</p>
        <div className="mt-10 space-y-8 text-[15px] leading-8 text-[#556175]">
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">1. About these terms</h2>
            <p className="mt-2">These terms govern your use of the {siteConfig.name} website and services. By using this website, you agree to these terms.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">2. Our services</h2>
            <p className="mt-2">Beryl provides staffing, recruitment, and human capital management services for households and corporate communities. Information on this website is provided for general information and does not constitute a binding offer of employment or placement.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">3. Submitting information</h2>
            <p className="mt-2">You agree to provide accurate and truthful information when submitting a staffing request, job application, enquiry, or any other form on this website. You must not submit unlawful, misleading, or harmful content.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">4. Recruitment and placement</h2>
            <p className="mt-2">Submitting an application does not guarantee employment. Requesting staff does not guarantee the availability of a candidate. Beryl assesses candidates and client requirements and may accept or decline requests at its discretion.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">5. Intellectual property</h2>
            <p className="mt-2">The content, branding, and materials on this website belong to {siteConfig.name} or their respective owners and may not be used without permission.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">6. Limitation of liability</h2>
            <p className="mt-2">To the extent permitted by law, Beryl is not liable for indirect or consequential loss arising from your use of this website. We take reasonable care to keep information accurate, but we do not guarantee that the website will always be available or error-free.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">7. Changes to these terms</h2>
            <p className="mt-2">We may update these terms from time to time. Continued use of the website after changes means you accept the updated terms.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#0a1628] font-sans">8. Contact</h2>
            <p className="mt-2">Questions about these terms? Contact us at <a className="text-[#0c2a6c] underline underline-offset-4" href={siteConfig.emailHref}>{siteConfig.email}</a> or <a className="text-[#0c2a6c] underline underline-offset-4" href={siteConfig.phoneHref}>{siteConfig.phone}</a>.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
