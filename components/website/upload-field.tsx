"use client";

import { useRef, useState } from "react";
import { FileCheck2, Image as ImageIcon, Loader2, UploadCloud, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type UploadedFile = {
  url: string;
  path: string;
  name: string;
};

const MAX_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png"];
const DOCUMENT_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
];

/**
 * File upload field for the public registration forms.
 * Uploads straight to `/api/public/upload` and returns the stored URL.
 */
export function UploadField({
  id,
  label,
  hint,
  required = false,
  accept,
  kind,
  folder,
  value,
  onChange,
  preview = false,
  className,
}: {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  accept: string;
  kind: "image" | "document";
  folder: "applications" | "staff-resumes" | "staff-photos" | "client-passports";
  value: UploadedFile | null;
  onChange: (next: UploadedFile | null) => void;
  preview?: boolean;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file: File | undefined) {
    setError("");
    if (!file) return;

    const allowed = kind === "image" ? IMAGE_TYPES : DOCUMENT_TYPES;
    if (file.type && !allowed.includes(file.type)) {
      setError(
        kind === "image"
          ? "Upload a JPEG or PNG image."
          : "Upload a PDF, Word document, JPEG or PNG.",
      );
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Your file must be 5MB or smaller.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    onChange(null);
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("folder", folder);
      const res = await fetch("/api/public/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Could not upload your file.");
      }
      onChange({ url: data.url, path: data.path || "", name: file.name });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not upload your file.");
      if (inputRef.current) inputRef.current.value = "";
    } finally {
      setUploading(false);
    }
  }

  function clear() {
    setError("");
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>
        {label} {required ? <span className="text-[#f22c2d]">*</span> : null}
      </Label>
      <div className="rounded-md border border-dashed border-[#d8dfe7] bg-[#f9fbfe] p-4">
        {value ? (
          <div className="flex items-center gap-3">
            {preview && kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value.url}
                alt={`${label} preview`}
                className="h-16 w-16 flex-none rounded-md border border-[#d8dfe7] object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-md bg-[#e7effb] text-[#0c2a6c]">
                {kind === "image" ? (
                  <ImageIcon className="h-5 w-5" />
                ) : (
                  <FileCheck2 className="h-5 w-5" />
                )}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-[#0a1628]">
                {value.name || "Uploaded file"}
              </p>
              <p className="text-xs font-medium text-[#166534]">Uploaded successfully</p>
            </div>
            <button
              type="button"
              onClick={clear}
              aria-label={`Remove ${label}`}
              className="rounded-md p-2 text-[#556175] transition-colors hover:bg-[#e7effb] hover:text-[#0a1628]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : uploading ? (
          <p className="inline-flex items-center gap-2 text-sm text-[#556175]" aria-live="polite">
            <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
          </p>
        ) : (
          <div className="flex items-center gap-3">
            <UploadCloud className="h-5 w-5 flex-none text-[#0c2a6c]" />
            <input
              ref={inputRef}
              id={id}
              type="file"
              accept={accept}
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="block w-full text-sm text-[#0a1628] file:mr-3 file:rounded-md file:border-0 file:bg-[#e7effb] file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-[#0c2a6c]"
            />
          </div>
        )}
      </div>
      {hint ? <p className="text-xs leading-5 text-[#556175]">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs font-medium text-[#b91c1c]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
