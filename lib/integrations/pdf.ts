/**
 * Optional server-side HTML → PDF adapter.
 *
 * Configure one of:
 *   PDFSHIFT_API_KEY                      (https://pdfshift.io)
 *   PDF_API_URL (+ optional PDF_API_KEY)   (any service accepting { html, filename })
 *
 * When not configured, the platform still offers print-to-PDF from the browser
 * for payslips, contracts, and reports.
 */

export function isPdfConfigured() {
  return Boolean(process.env.PDFSHIFT_API_KEY || process.env.PDF_API_URL);
}

export type PdfResult = { ok: true; buffer: ArrayBuffer; provider: string } | { ok: false; error: string };

export async function renderPdf(html: string, filename = "beryl-document"): Promise<PdfResult> {
  if (process.env.PDFSHIFT_API_KEY) {
    try {
      const res = await fetch("https://api.pdfshift.io/v3/convert/pdf", {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`api:${process.env.PDFSHIFT_API_KEY}`).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ source: html, landscape: false, use_print: true }),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return { ok: false, error: `PDFShift error ${res.status}: ${text.slice(0, 200)}` };
      }
      return { ok: true, buffer: await res.arrayBuffer(), provider: "pdfshift" };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "PDFShift request failed" };
    }
  }

  if (process.env.PDF_API_URL) {
    try {
      const res = await fetch(process.env.PDF_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.PDF_API_KEY ? { Authorization: `Bearer ${process.env.PDF_API_KEY}` } : {}),
        },
        body: JSON.stringify({ html, filename }),
      });
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        return { ok: false, error: `PDF service error ${res.status}: ${text.slice(0, 200)}` };
      }
      return { ok: true, buffer: await res.arrayBuffer(), provider: "custom" };
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : "PDF request failed" };
    }
  }

  return { ok: false, error: "PDF rendering is not configured (PDFSHIFT_API_KEY or PDF_API_URL)." };
}
