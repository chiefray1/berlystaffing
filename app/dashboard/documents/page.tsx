import { DocumentsManager } from "@/components/dashboard/documents-manager";

export const metadata = { title: "Documents" };
export const dynamic = "force-dynamic";

export default function Page() {
  return <DocumentsManager />;
}
