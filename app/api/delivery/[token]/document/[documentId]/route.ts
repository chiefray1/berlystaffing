import {
  getDispatchByToken,
  isDispatchExpired,
  readDocumentFile,
} from "@/lib/services/document-dispatch";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ token: string; documentId: string }> },
) {
  const { token, documentId } = await ctx.params;
  const dispatch = await getDispatchByToken(token);
  if (!dispatch) return new Response("Delivery pack not found.", { status: 404 });
  if (dispatch.status === "draft" || dispatch.status === "cancelled") {
    return new Response("This delivery pack is not available.", { status: 404 });
  }
  if (isDispatchExpired(dispatch.expiresAt)) {
    return new Response("This delivery link has expired.", { status: 410 });
  }

  const document = dispatch.documents.find((item) => item.id === documentId);
  if (!document) return new Response("Document not found.", { status: 404 });

  const file = await readDocumentFile(document);
  if (!file) return new Response("The document file is unavailable.", { status: 404 });

  const safeName = document.fileName.replace(/[^a-zA-Z0-9._-]/g, "-") || "document";
  return new Response(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": document.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
