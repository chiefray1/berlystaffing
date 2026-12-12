import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <section className="section-pad bg-[#fbf8f4]">
      <div className="container-shell max-w-[860px]">
        <p className="section-kicker">Legal</p>
        <h1 className="section-title">Privacy Policy</h1>
        <p className="mt-4 text-[15px] text-[#6a7a77]">Last updated: {new Date().getFullYear()}</p>
        <div className="mt-10 space-y-8 text-[15px] leading-8 text-[#5f6d6a]">
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">1. Who we are</h2>
            <p className="mt-2">{siteConfig.name} (&ldquo;Beryl&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is a human capital development and staffing company. We connect households and corporate communities with staffing support and connect candidates with employment opportunities.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">2. Information we collect</h2>
            <p className="mt-2">When you use our website or services, we may collect information you provide directly, including your name, email address, phone number, location, staffing requirements, job application details, work experience, and any documents you choose to submit (such as a CV). We also collect basic technical information needed to operate and secure our website.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">3. How we use your information</h2>
            <p className="mt-2">We use your information to respond to enquiries, process staffing requests, review job applications, match candidates with opportunities, communicate with you, improve our services, and meet our legal and business obligations.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">4. Sharing your information</h2>
            <p className="mt-2">We do not sell your personal information. We may share relevant candidate information with prospective clients only where appropriate for a staffing request and with regard to your application. We may also share information with service providers who help us operate our platform, subject to confidentiality obligations.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">5. Data protection</h2>
            <p className="mt-2">We take reasonable administrative and technical measures to protect personal information against unauthorised access, loss, misuse, or disclosure. We handle personal data in line with applicable Nigerian data protection requirements, including the Nigeria Data Protection Act 2023.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">6. Data retention</h2>
            <p className="mt-2">We keep personal information only for as long as necessary for the purposes for which it was collected, including recruitment, placement, legal, and record-keeping purposes.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">7. Your choices</h2>
            <p className="mt-2">You may request access to, correction of, or deletion of your personal information, subject to applicable legal requirements. To make a request, contact us using the details below.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-[#243332] font-sans">8. Contact us</h2>
            <p className="mt-2">For privacy questions or requests, contact {siteConfig.name} at <a className="text-[#2f5d57] underline underline-offset-4" href={siteConfig.emailHref}>{siteConfig.email}</a> or <a className="text-[#2f5d57] underline underline-offset-4" href={siteConfig.phoneHref}>{siteConfig.phone}</a>.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
