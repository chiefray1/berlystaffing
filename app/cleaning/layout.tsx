import type { Metadata } from "next";
import { CleaningHeader } from "@/components/cleaning/cleaning-header";
import { CleaningFooter } from "@/components/cleaning/cleaning-footer";
import { CleaningWhatsAppButton } from "@/components/cleaning/cleaning-whatsapp-button";
import { cleaningConfig } from "@/lib/content/cleaning";

const title = "Beryl Cleaning & Fumigation Abuja | One call cleans it all…";
const description =
  "Premium residential, commercial and industrial cleaning, plus fumigation and pest control in Abuja. Book online or call +234 810 915 2090 — one call cleans it all…";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "cleaning services Abuja",
    "fumigation Abuja",
    "pest control Abuja",
    "residential cleaning Abuja",
    "office cleaning Abuja",
    "industrial cleaning Abuja",
    "deep cleaning Abuja",
    "post-construction cleaning Abuja",
    "Beryl Cleaning & Fumigation",
  ],
  alternates: { canonical: "/cleaning" },
  openGraph: {
    title,
    description,
    url: "/cleaning",
    siteName: cleaningConfig.name,
    type: "website",
    locale: "en_NG",
    images: [
      {
        url: "/images/cleaning/residential-cleaning.jpg",
        width: 1344,
        height: 756,
        alt: "Beryl Cleaning & Fumigation professionals refreshing a bright living room in Abuja",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/cleaning/residential-cleaning.jpg"],
  },
  robots: { index: true, follow: true },
};

export default function CleaningLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="cleaning-site flex min-h-screen flex-col">
      <CleaningHeader />
      <main className="flex-1">{children}</main>
      <CleaningFooter />
      <CleaningWhatsAppButton />
    </div>
  );
}
