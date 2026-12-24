import {
  CLIENT_SOP_REFERENCE,
  clientSopDeploymentTerms,
  clientSopPaymentDetails,
  clientSopScopeNotes,
  clientSopServices,
  clientsStatutoryFees,
  staffConversionPolicy,
  staffSalaryStructure,
} from "@/lib/content/client-sop";
import { trainingProgrammePillars } from "@/lib/content/domestic-staff-training";

// The original document names the sample client. The public SOP shows the
// sample format without publishing that client's identity or location.
const samplePreference: { label: string; value: string }[] = [
  { label: "Client", value: "Mrs. I. (sample client)" },
  { label: "Location", value: "Abuja (sample)" },
  { label: "Staff", value: "Nanny" },
  { label: "Age", value: "22–30 years" },
  { label: "Tribe", value: "Any tribe (Igbo precisely)" },
  { label: "State of Origin", value: "Any state" },
  { label: "Religion", value: "Christian (no white garment worshipper)" },
  {
    label: "Specific skills needed",
    value:
      "House management and cleaning, reading and writing communication skills, ability to take instructions and execute tasks excellently, child management, home organizing, and basic cooking skills.",
  },
  { label: "Agreed Salary", value: "₦170,000 (inclusive of monthly admin fee)" },
  { label: "Accommodation", value: "Live-in" },
  {
    label: "Off duty",
    value: "Twice in a month (Saturday afternoon to Sunday evening, or Monday morning, 7:00 am)",
  },
  { label: "Core duties", value: "Caring for the children, the home, and running shopping errands." },
];

function SopSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="font-display text-[1.5rem] leading-snug text-[#0a1628]">{title}</h3>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-[#556175]">{children}</div>
    </section>
  );
}

export function ClientSopDocument() {
  return (
    <article
      aria-labelledby="client-sop-title"
      className="surface overflow-hidden border-[#d8dfe7] bg-[#fdfeff]"
    >
      <header className="border-b border-[#d8dfe7] bg-[#fdfeff] px-6 py-7 sm:px-10 sm:py-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#f22c2d]">
              Beryl Technology Ltd.
            </p>
            <p className="mt-1 text-sm text-[#556175]">
              Your human capital development partner · RC1069525
            </p>
          </div>
          <p className="rounded-md border border-[#d8dfe7] bg-[#e7effb] px-3 py-1.5 text-xs font-semibold text-[#0c2a6c]">
            Ref: {CLIENT_SOP_REFERENCE}
          </p>
        </div>
        <h2
          id="client-sop-title"
          className="mt-6 font-display text-3xl leading-tight text-[#0a1628] sm:text-4xl"
        >
          Standard Operating Procedure (SOP) for Clients
        </h2>
        <p className="mt-4 text-[15px] leading-7 text-[#556175]">
          Welcome to Beryl Domestic Services! We are here to make domestic staffing stress-free. Our
          process is simple: just tell us what kind of help you need.
        </p>
      </header>

      <div className="space-y-10 px-6 py-8 sm:px-10 sm:py-10">
        <SopSection title="Company Overview">
          <p>
            Beryl Technology Ltd (BTL) is a Human Resource and Domestic Staff Outsourcing Consulting
            Company, committed to becoming a globally recognized brand in human capital development
            and support services.
          </p>
        </SopSection>

        <SopSection title="Our Services">
          <ul className="grid gap-2 sm:grid-cols-2">
            {clientSopServices.map((service, index) => (
              <li key={service} className="flex gap-3">
                <span className="font-semibold text-[#0c2a6c]">{index + 1}.</span>
                <span>{service}</span>
              </li>
            ))}
          </ul>
          <p>
            We are dedicated to delivering exceptional service with the highest standards of
            professionalism, confidentiality, and excellence.
          </p>
        </SopSection>

        <SopSection title="Clients Statutory Fees">
          <div className="overflow-x-auto rounded-lg border border-[#d8dfe7]">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-[#e7effb] text-[#0a1628]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">No.</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Fee</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Amount</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d8dfe7]">
                {clientsStatutoryFees.map((fee) => (
                  <tr key={fee.number} className="align-top">
                    <td className="px-4 py-3 font-semibold text-[#0c2a6c]">{fee.number}</td>
                    <td className="px-4 py-3 font-medium text-[#0a1628]">{fee.item}</td>
                    <td className="px-4 py-3 text-[#0a1628]">{fee.amount}</td>
                    <td className="px-4 py-3 text-[#556175]">{fee.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            To ensure commitment on the staff while the staff is at work, the company shall manage
            the domestic staff as they work with our clients. Salaries and entitlements are paid into
            the Beryl Technology account provided.
          </p>
        </SopSection>

        <SopSection title="Domestic Staff Training, Verification and Certification">
          <p>
            Domestic staff are trained, verified, and certified before deployment. The programme
            prepares staff for professional home service, confirms their background and medical
            fitness, and issues certification so clients can engage them with confidence.
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {trainingProgrammePillars.map((pillar) => (
              <div key={pillar.slug} className="rounded-lg border border-[#d8dfe7] bg-[#f9fbfe] p-4">
                <p className="text-sm font-semibold text-[#0a1628]">{pillar.title}</p>
                <p className="mt-1.5 text-sm leading-6 text-[#556175]">{pillar.summary}</p>
              </div>
            ))}
          </div>
        </SopSection>

        <SopSection title="Staff Salary Structure">
          <p>
            Domestic staff: the client pays statutory fees prior to deployment.
          </p>
          <div className="overflow-x-auto rounded-lg border border-[#d8dfe7]">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-[#e7effb] text-[#0a1628]">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Basic Category</th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Experienced Categories (Older)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d8dfe7]">
                {staffSalaryStructure.map((row) => (
                  <tr key={row.role}>
                    <td className="px-4 py-3 font-medium text-[#0a1628]">{row.role}</td>
                    <td className="px-4 py-3 text-[#0a1628]">{row.basic}</td>
                    <td className="px-4 py-3 text-[#0a1628]">{row.experienced}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Other domestic staff can be discussed.</p>
          <div className="rounded-lg border border-[#d8dfe7] bg-[#e7effc] p-4">
            <p className="font-semibold text-[#0a1628]">Graduate Staffing</p>
            <p className="mt-1">
              May be based on the standard salary structure of the client organization and previous
              productivity performance, subject to review.
            </p>
          </div>
        </SopSection>

        <SopSection title="Payment Details">
          <div className="rounded-lg border border-[#d8dfe7] bg-[#e7effc] p-5">
            <p className="font-semibold text-[#0a1628]">All payments should be made to:</p>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-[#556175]">Account Name</dt>
                <dd className="mt-0.5 font-semibold text-[#0a1628]">
                  {clientSopPaymentDetails.accountName}
                </dd>
              </div>
              <div>
                <dt className="text-[#556175]">Account Number</dt>
                <dd className="mt-0.5 font-semibold text-[#0a1628]">
                  {clientSopPaymentDetails.accountNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[#556175]">Bank</dt>
                <dd className="mt-0.5 font-semibold text-[#0a1628]">
                  {clientSopPaymentDetails.bank}
                </dd>
              </div>
            </dl>
          </div>
        </SopSection>

        <SopSection title="Terms and Conditions of Deployment">
          <ul className="space-y-3">
            {clientSopDeploymentTerms.map((term) => (
              <li key={term.title} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[11px] h-1.5 w-1.5 flex-none rounded-full bg-[#0c2a6c]"
                />
                <span>
                  <strong className="font-semibold text-[#0a1628]">{term.title}:</strong>{" "}
                  {term.text}
                </span>
              </li>
            ))}
          </ul>
        </SopSection>

        <SopSection title="Staff Replacement Policy">
          <p>
            BTL shall provide the first replacement of a deployed staff member in accordance with the
            terms of the service agreement. However, if the replaced staff leaves or the client
            requires a new replacement within one month of the first replacement, the client shall
            bear the cost of any subsequent staff replacement, including the applicable recruitment
            and deployment logistics.
          </p>
        </SopSection>

        <SopSection title="Outsourcing Services: Staff Management Policy">
          <p>BTL operates under a Direct Staff Management Model:</p>
          <ul className="space-y-2">
            {[
              "All staff remain BTL employees.",
              "Salaries and management fees are paid to the designated BTL Account.",
              "BTL handles all staff conduct, performance, and disciplinary matters.",
              "Clients may not convert staff to personal hires without written consent and payment of a conversion fee.",
            ].map((item) => (
              <li key={item} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[11px] h-1.5 w-1.5 flex-none rounded-full bg-[#0c2a6c]"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SopSection>

        <SopSection title="Staff Conversion Policy">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#d8dfe7] bg-[#e7effc] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#556175]">
                Authorized Conversion Fee
              </p>
              <p className="mt-1 font-display text-2xl text-[#0a1628]">
                {staffConversionPolicy.authorizedFee}
              </p>
            </div>
            <div className="rounded-lg border border-[#d8dfe7] bg-[#e7effc] p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#556175]">
                Unauthorized Conversion Penalty
              </p>
              <p className="mt-1 font-display text-2xl text-[#0a1628]">
                {staffConversionPolicy.unauthorizedPenalty}
              </p>
            </div>
          </div>
          <p>
            BTL shall not be held liable for any incident arising from unauthorized staff conversion.
          </p>
        </SopSection>

        <SopSection title="Domestic Staff Scope of Job">
          <ul className="space-y-3">
            {clientSopScopeNotes.map((note) => (
              <li key={note} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="mt-[11px] h-1.5 w-1.5 flex-none rounded-full bg-[#0c2a6c]"
                />
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </SopSection>

        <SopSection title="Client Staff Preference (Sample)">
          <p>
            The following sample from the SOP shows the staff preferences a client may specify. You
            will outline your own requirements with a Beryl coordinator.
          </p>
          <dl className="divide-y divide-[#d8dfe7] rounded-lg border border-[#d8dfe7] bg-[#f9fbfe]">
            {samplePreference.map((item) => (
              <div key={item.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[210px_1fr] sm:gap-4">
                <dt className="text-sm font-semibold text-[#0a1628]">{item.label}</dt>
                <dd className="text-sm leading-6 text-[#556175]">{item.value}</dd>
              </div>
            ))}
          </dl>
        </SopSection>
      </div>
    </article>
  );
}
