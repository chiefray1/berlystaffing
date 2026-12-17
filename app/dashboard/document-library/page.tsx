"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Building2,
  FileText,
  FolderOpen,
  Loader2,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AUDIENCE_LABELS,
  formatFileSize,
  type DocumentAudience,
  type LibraryDocument,
} from "@/lib/content/deployment-documents";

const inputClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

export default function DocumentLibraryPage() {
  const [items, setItems] = useState<LibraryDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [audience, setAudience] = useState<DocumentAudience>("staff");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/document-library", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load the document library.");
      setItems(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the document library.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const grouped = useMemo(
    () => ({
      staff: items.filter((item) => item.audience === "staff" && item.isActive !== false),
      client: items.filter((item) => item.audience === "client" && item.isActive !== false),
    }),
    [items],
  );

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!file) {
      setError("Choose a PDF, Word document or image to upload.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Give the document a clear name.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("audience", audience);
      form.append("name", name.trim());
      form.append("description", description.trim());
      form.append("file", file);
      const res = await fetch("/api/admin/document-library", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed.");
      const item = data.item as LibraryDocument;
      setNotice(`“${item.name}” added to the ${AUDIENCE_LABELS[item.audience]} pack.`);
      setName("");
      setDescription("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function remove(item: LibraryDocument) {
    if (!confirm(`Delete “${item.name}” from the document library? Existing sent packs keep their own copy.`)) {
      return;
    }
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/document-library?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Could not delete the document.");
      setNotice(`“${item.name}” deleted from the library.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete the document.");
    }
  }

  return (
    <DashboardShell
      title="Document Library"
      description="Private client and staff documents available to attach to deployment letters and engagement packs."
      actions={
        <Link
          href="/dashboard/deployment-letters"
          className="inline-flex items-center gap-2 rounded-full border border-[#d6d0c8] bg-white px-4 py-2 text-sm font-medium text-[#3f5f59] hover:bg-[#f8f6f2]"
        >
          <ArrowLeft className="h-4 w-4" /> Deployment letters
        </Link>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
        )}
        {notice && (
          <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</div>
        )}

        <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <form onSubmit={upload} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-[#2f5d57]" />
              <h2 className="font-display text-2xl text-[#223332]">Add a document</h2>
            </div>
            <p className="mt-1 text-sm leading-6 text-[#6a7a77]">
              Upload the letter, agreement, policy or form that should travel with a pack. Files are kept
              privately and only shared through secure expiring links or direct attachments.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <Label htmlFor="doc-audience">Who is it for?</Label>
                <select
                  id="doc-audience"
                  className={`${inputClass} mt-2`}
                  value={audience}
                  onChange={(event) => setAudience(event.target.value as DocumentAudience)}
                >
                  <option value="staff">Staff pack</option>
                  <option value="client">Client pack</option>
                </select>
              </div>
              <div>
                <Label htmlFor="doc-name">Document name</Label>
                <Input
                  id="doc-name"
                  className="mt-2"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Deployment Letter, Service Agreement, Home Policy"
                  required
                />
              </div>
              <div>
                <Label htmlFor="doc-description">Description (optional)</Label>
                <Textarea
                  id="doc-description"
                  className="mt-2"
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="A short note shown to admins when selecting documents."
                />
              </div>
              <div>
                <Label htmlFor="doc-file">File</Label>
                <input
                  id="doc-file"
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  onChange={(event) => {
                    const next = event.target.files?.[0] || null;
                    setFile(next);
                    if (next && !name.trim()) {
                      setName(next.name.replace(/\.[^.]+$/, ""));
                    }
                  }}
                  className="mt-2 block w-full cursor-pointer rounded-xl border border-dashed border-[#cfc8be] bg-[#fcfaf7] px-4 py-3 text-sm text-[#5b6967] file:mr-3 file:rounded-full file:border-0 file:bg-[#2f5d57] file:px-4 file:py-2 file:text-sm file:font-medium file:text-white"
                />
                <p className="mt-1 text-xs text-[#7a8683]">PDF, DOC, DOCX, PNG or JPG · up to 10MB</p>
              </div>
              <Button type="submit" className="w-full" disabled={uploading}>
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" /> Add to library
                  </>
                )}
              </Button>
            </div>
          </form>

          <div className="space-y-6">
            <div className="rounded-2xl border border-[#e6e0d8] bg-[#fbf9f6] px-5 py-4 text-sm leading-6 text-[#5f6d6a]">
              <FolderOpen className="mr-2 inline h-4 w-4 text-[#2f5d57]" />
              These replace the desktop folders. When you create a{" "}
              <Link href="/dashboard/deployment-letters" className="font-medium text-[#2f5d57] underline underline-offset-4">
                deployment letter or engagement pack
              </Link>
              , pick the documents to attach from here. Staff packs show staff documents; client packs
              show client documents.
            </div>

            {(["staff", "client"] as DocumentAudience[]).map((group) => {
              const Icon = group === "staff" ? Users : Building2;
              return (
                <section key={group} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#edf4f2] text-[#4f7470]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h2 className="font-display text-xl text-[#223332]">{AUDIENCE_LABELS[group]} pack documents</h2>
                        <p className="text-xs text-[#7a8683]">{grouped[group].length} document{grouped[group].length === 1 ? "" : "s"}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="text-xs font-medium text-[#2f5d57] underline underline-offset-4"
                      onClick={() => {
                        setAudience(group);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Add to {AUDIENCE_LABELS[group].toLowerCase()} pack
                    </button>
                  </div>

                  <div className="mt-4 space-y-3">
                    {loading ? (
                      <p className="py-6 text-center text-sm text-[#7a8683]">
                        <Loader2 className="mx-auto mb-2 h-4 w-4 animate-spin" /> Loading documents...
                      </p>
                    ) : grouped[group].length === 0 ? (
                      <p className="rounded-xl border border-dashed border-[#e6e0d8] px-4 py-6 text-center text-sm text-[#7a8683]">
                        No {AUDIENCE_LABELS[group].toLowerCase()} documents yet. Upload one using the form.
                      </p>
                    ) : (
                      grouped[group].map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-4 rounded-xl border border-[#eee8e0] p-4"
                        >
                          <div className="flex min-w-0 items-start gap-3">
                            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#f2f8f6] text-[#2f5d57]">
                              <FileText className="h-5 w-5" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-medium text-[#223332]">{item.name}</p>
                              <p className="mt-0.5 truncate text-xs text-[#7a8683]">
                                {item.fileName} · {formatFileSize(item.sizeBytes)}
                              </p>
                              {item.description ? (
                                <p className="mt-1 text-xs leading-5 text-[#6a7a77]">{item.description}</p>
                              ) : null}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void remove(item)}
                            className="rounded-lg p-2 text-[#a44f4f] hover:bg-[#f9ecec]"
                            title="Delete document"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
