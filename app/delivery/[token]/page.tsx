import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Download, FileText, LockKeyhole, Phone, Mail } from "lucide-react";
import { getDispatchByToken, isDispatchExpired } from "@/lib/services/document-dispatch";
import {
  AUDIENCE_LABELS,
  formatFileSize,
  longDate,
} from "@/lib/content/deployment-documents";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { token } = await params;
  const dispatch = await getDispatchByToken(token).catch(() => null);
  return {
    title: dispatch?.subject ? `${dispatch.subject} | Secure document pack` : "Secure document pack",
    robots: { index: false, follow: false },
  };
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f9fbfe] text-[#0a1628]" style={{ fontFamily: "Aptos, 'Segoe UI', sans-serif" }}>
      <header className="border-b border-[#d8dfe7] bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-5">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0c2a6c] text-sm font-bold text-white">
              BTL
            </span>
            <span>
              <span className="block text-lg font-semibold leading-tight text-[#0a1628]">Beryl Technology Ltd.</span>
              <span className="block text-xs text-[#5c6b82]">Secure document delivery</span>
            </span>
          </Link>
          <span className="hidden items-center gap-2 rounded-full border border-[#d8dfe7] bg-[#f4f8fe] px-3 py-1.5 text-xs font-medium text-[#0c2a6c] sm:inline-flex">
            <LockKeyhole className="h-3.5 w-3.5" /> Private link
          </span>
        </div>
      </header>
      {children}
      <footer className="mt-16 border-t border-[#d8dfe7] bg-white">
        <div className="mx-auto flex max-w-4xl flex-col gap-2 px-5 py-6 text-sm text-[#5c6b82] sm:flex-row sm:items-center sm:justify-between">
          <p>Beryl Technology Ltd. · Your Human Capital Development Partner</p>
          <p className="flex flex-wrap items-center gap-4">
            <a href="tel:09033905066" className="inline-flex items-center gap-1.5 hover:text-[#0c2a6c]">
              <Phone className="h-3.5 w-3.5" /> 0903 390 5066
            </a>
            <a href="mailto:beryldomestics@gmail.com" className="inline-flex items-center gap-1.5 hover:text-[#0c2a6c]">
              <Mail className="h-3.5 w-3.5" /> beryldomestics@gmail.com
            </a>
          </p>
        </div>
      </footer>
    </main>
  );
}

export default async function DeliveryPage({ params }: Params) {
  const { token } = await params;
  const dispatch = await getDispatchByToken(token).catch(() => null);

  if (!dispatch) {
    return (
      <Shell>
        <section className="mx-auto max-w-2xl px-5 py-20 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fdecec] text-[#b42318]">
            <AlertCircle className="h-7 w-7" />
          </span>
          <h1 className="mt-6 text-3xl font-semibold">This document link is not valid</h1>
          <p className="mt-3 leading-7 text-[#5c6b82]">
            The secure delivery link could not be found. Check that you opened the complete link from
            your message, or contact the Beryl office and we will resend it.
          </p>
          <a
            href={`mailto:${siteConfig.email}?subject=${encodeURIComponent("Document delivery link help")}`}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#0c2a6c] px-5 py-3 text-sm font-medium text-white"
          >
            Contact Beryl Technology Ltd.
          </a>
        </section>
      </Shell>
    );
  }

  const expired = isDispatchExpired(dispatch.expiresAt);
  const unavailable = dispatch.status === "draft" || dispatch.status === "cancelled";

  if (expired || unavailable) {
    return (
      <Shell>
        <section className="mx-auto max-w-2xl px-5 py-20 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fff4e5] text-[#b54708]">
            <AlertCircle className="h-7 w-7" />
          </span>
          <h1 className="mt-6 text-3xl font-semibold">
            {expired ? "This delivery link has expired" : "This document pack is not available"}
          </h1>
          <p className="mt-3 leading-7 text-[#5c6b82]">
            For your security, delivery links expire. Contact the Beryl office on 0903 390 5066 or{" "}
            {siteConfig.email} and quote reference <strong>{dispatch.reference}</strong> so we can send a
            fresh link.
          </p>
        </section>
      </Shell>
    );
  }

  return (
    <Shell>
      <section className="mx-auto max-w-4xl px-5 py-10 sm:py-14">
        <div className="rounded-3xl border border-[#d8dfe7] bg-white p-6 shadow-sm sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#e7effb] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#0c2a6c]">
              <LockKeyhole className="h-3.5 w-3.5" /> {AUDIENCE_LABELS[dispatch.audience]} document pack
            </span>
            <span className="text-xs text-[#75839a]">
              Ref: <strong className="text-[#0a1628]">{dispatch.reference}</strong>
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">{dispatch.subject}</h1>
          <p className="mt-2 text-sm text-[#5c6b82]">
            Prepared for <strong className="text-[#0a1628]">{dispatch.recipientName}</strong>
            {dispatch.sentAt ? ` · Sent ${longDate(dispatch.sentAt.slice(0, 10))}` : ""}
            {dispatch.expiresAt ? ` · Available until ${longDate(dispatch.expiresAt.slice(0, 10))}` : ""}
          </p>

          <article className="mt-8 whitespace-pre-line rounded-2xl border border-[#e3e9f2] bg-[#f9fbfe] p-6 text-[15px] leading-8 text-[#253750]">
            {dispatch.letterBody || dispatch.message || ""}
          </article>

          <div className="mt-10">
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <FileText className="h-5 w-5 text-[#0c2a6c]" /> Documents in this pack
            </h2>
            <p className="mt-1 text-sm text-[#5c6b82]">
              Download each document below. They are private to this link and are not indexed by search
              engines.
            </p>
            <div className="mt-5 space-y-3">
              {dispatch.documents.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#d8dfe7] p-5 text-sm text-[#5c6b82]">
                  No documents were attached to this pack.
                </p>
              ) : (
                dispatch.documents.map((document) => (
                  <div
                    key={document.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d8dfe7] bg-white p-4"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#e7effb] text-[#0c2a6c]">
                        <FileText className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-[#0a1628]">{document.name}</p>
                        <p className="truncate text-xs text-[#75839a]">
                          {document.fileName} · {formatFileSize(document.sizeBytes)}
                        </p>
                      </div>
                    </div>
                    <a
                      href={`/api/delivery/${encodeURIComponent(dispatch.accessToken)}/document/${encodeURIComponent(document.id)}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0c2a6c] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#0a2157]"
                    >
                      <Download className="h-4 w-4" /> Download
                    </a>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-10 rounded-2xl border border-[#e3e9f2] bg-[#f4f8fe] p-5 text-sm leading-7 text-[#42546e]">
            <p className="font-semibold text-[#0a1628]">Questions about this pack?</p>
            <p className="mt-1">
              Contact Beryl Technology Ltd. on{" "}
              <a href="tel:09033905066" className="font-medium text-[#0c2a6c] underline underline-offset-4">
                0903 390 5066
              </a>{" "}
              or{" "}
              <a
                href="mailto:beryldomestics@gmail.com"
                className="font-medium text-[#0c2a6c] underline underline-offset-4"
              >
                beryldomestics@gmail.com
              </a>
              . Quote reference {dispatch.reference}.
            </p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#0c2a6c] hover:underline">
            <ArrowLeft className="h-4 w-4" /> Visit Beryl Technology Ltd.
          </Link>
        </div>
      </section>
    </Shell>
  );
}
