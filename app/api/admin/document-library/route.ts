import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { logAudit } from "@/lib/services/audit";
import {
  createLibraryDocument,
  deleteLibraryDocument,
  listLibraryDocuments,
} from "@/lib/services/document-dispatch";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const items = await listLibraryDocuments();
    return NextResponse.json({ items });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not load documents." },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose a document file to upload." }, { status: 400 });
    }

    const audience = String(form.get("audience") || "staff");
    if (audience !== "client" && audience !== "staff") {
      return NextResponse.json({ error: "Audience must be client or staff." }, { status: 400 });
    }
    const name = String(form.get("name") || "").trim().slice(0, 200);
    if (name.length < 2) {
      return NextResponse.json({ error: "Give the document a clear name." }, { status: 400 });
    }
    const description = String(form.get("description") || "").trim().slice(0, 1000);

    const item = await createLibraryDocument({ file, audience, name, description });
    await logAudit({
      action: "document_library.created",
      entityType: "document_library",
      entityId: item.id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: { audience: item.audience, name: item.name, fileName: item.fileName },
    });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not upload the document." },
      { status: 400 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  try {
    const removed = await deleteLibraryDocument(id);
    if (!removed) return NextResponse.json({ error: "Document not found." }, { status: 404 });
    await logAudit({
      action: "document_library.deleted",
      entityType: "document_library",
      entityId: id,
      actorId: auth.profile?.id ?? null,
      actorEmail: auth.profile?.email ?? null,
      details: {},
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not delete the document." },
      { status: 500 },
    );
  }
}
