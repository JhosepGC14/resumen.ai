"use client";

import { FileText, UploadCloud } from "lucide-react";
import { type DragEvent, useId, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { ACCEPTED_FILE_TYPES, MAX_FILE_SIZE_BYTES } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  dict: Dictionary["upload"];
  onFileAccepted: (file: File) => void;
  disabled?: boolean;
}

const isAcceptedType = (file: File): boolean =>
  (ACCEPTED_FILE_TYPES as readonly string[]).includes(file.type) ||
  file.name.toLowerCase().endsWith(".pdf");

export const UploadZone = ({ dict, onFileAccepted, disabled = false }: UploadZoneProps) => {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndAccept = (file: File | undefined) => {
    if (!file) return;

    if (!isAcceptedType(file)) {
      setError(dict.errors.invalidType);
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(dict.errors.tooLarge);
      return;
    }

    setError(null);
    onFileAccepted(file);
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (disabled) return;
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    validateAndAccept(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="w-full">
      {/* A <label> makes the whole area natively clickable, while the visually
          hidden (but focusable) input keeps it keyboard-accessible. */}
      <label
        htmlFor={inputId}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "group relative flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors",
          "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/60 hover:bg-accent/40",
          disabled && "pointer-events-none opacity-60",
        )}
      >
        <span
          className={cn(
            "flex size-14 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors",
            isDragging ? "border-primary text-primary" : "group-hover:text-foreground",
          )}
        >
          <UploadCloud className="size-6" aria-hidden="true" />
        </span>

        <div className="space-y-1">
          <p className="text-base font-medium">{dict.drop}</p>
          <p className="text-sm text-muted-foreground">{dict.browse}</p>
        </div>

        <span className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          <FileText className="size-4" aria-hidden="true" />
          {dict.button}
        </span>

        <p className="max-w-xs text-xs text-muted-foreground">{dict.hint}</p>

        <input
          id={inputId}
          type="file"
          accept="application/pdf,.pdf"
          className="sr-only"
          disabled={disabled}
          onChange={(event) => validateAndAccept(event.target.files?.[0])}
        />
      </label>

      {error ? (
        <p role="alert" className="mt-3 text-center text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
};
