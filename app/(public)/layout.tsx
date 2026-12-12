import { SiteHeader } from "@/components/website/site-header";
import { SiteFooter } from "@/components/website/site-footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
