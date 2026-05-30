import { useCallback, useRef, useState } from "react";
import { CheckCircle2, FileText, Loader2, Upload, X, XCircle } from "lucide-react";

export type DocumentStatus = "idle" | "uploading" | "pending" | "approved" | "rejected";

export interface DocumentUploadProps {
  label: string;
  description?: string;
  accept?: string;
  initialUrl?: string;
  initialStatus?: DocumentStatus;
  onChange?: (dataUrl: string | null) => void;
}

const STATUS_STYLES: Record<DocumentStatus, string> = {
  idle: "border-border text-muted-foreground",
  uploading: "border-primary/60 text-primary",
  pending: "border-amber-400/40 bg-amber-500/10 text-amber-300",
  approved: "border-emerald-400/40 bg-emerald-500/10 text-emerald-300",
  rejected: "border-rose-400/40 bg-rose-500/10 text-rose-300",
};

const STATUS_LABEL: Record<DocumentStatus, string> = {
  idle: "Aucun fichier",
  uploading: "Envoi en cours…",
  pending: "En attente de validation",
  approved: "Approuvé",
  rejected: "Refusé",
};

export function DocumentUpload({
  label,
  description,
  accept = "image/*,application/pdf",
  initialUrl,
  initialStatus = "idle",
  onChange,
}: DocumentUploadProps) {
  const [url, setUrl] = useState<string | null>(initialUrl ?? null);
  const [status, setStatus] = useState<DocumentStatus>(initialUrl ? "pending" : initialStatus);
  const [progress, setProgress] = useState(0);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const f = files?.[0];
      if (!f) return;
      if (f.size > 5 * 1024 * 1024) {
        setStatus("rejected");
        return;
      }
      setStatus("uploading");
      setProgress(0);
      // Simulated upload progress
      const tick = window.setInterval(() => {
        setProgress((p) => Math.min(95, p + 15));
      }, 120);
      const reader = new FileReader();
      reader.onload = () => {
        window.clearInterval(tick);
        setProgress(100);
        const dataUrl = String(reader.result || "");
        setUrl(dataUrl);
        setStatus("pending");
        onChange?.(dataUrl);
      };
      reader.onerror = () => {
        window.clearInterval(tick);
        setStatus("rejected");
      };
      reader.readAsDataURL(f);
    },
    [onChange],
  );

  const clear = () => {
    setUrl(null);
    setStatus("idle");
    setProgress(0);
    onChange?.(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${STATUS_STYLES[status]}`}
        >
          {status === "approved" && <CheckCircle2 className="h-3 w-3" />}
          {status === "rejected" && <XCircle className="h-3 w-3" />}
          {status === "uploading" && <Loader2 className="h-3 w-3 animate-spin" />}
          {STATUS_LABEL[status]}
        </span>
      </div>
      {description && <p className="text-xs text-muted-foreground">{description}</p>}

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed bg-background/40 px-4 py-6 text-center transition-colors ${
          drag ? "border-primary bg-primary/5" : "border-border hover:border-primary/60"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {url ? (
          <div className="flex w-full items-center gap-3">
            {url.startsWith("data:image") || url.match(/\.(png|jpg|jpeg|webp)$/i) ? (
              <img
                src={url}
                alt={label}
                className="h-14 w-14 rounded-lg border border-border object-cover"
              />
            ) : (
              <span className="grid h-14 w-14 place-items-center rounded-lg border border-border bg-background text-primary">
                <FileText className="h-5 w-5" />
              </span>
            )}
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-sm font-semibold text-foreground">Fichier prêt</p>
              <p className="truncate text-xs text-muted-foreground">{label} · cliquez pour remplacer</p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                clear();
              }}
              aria-label="Retirer"
              className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground hover:border-rose-400 hover:text-rose-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 text-primary">
              <Upload className="h-5 w-5" />
            </span>
            <p className="text-sm text-foreground">Glissez votre fichier ici ou cliquez</p>
            <p className="text-[11px] text-muted-foreground">PDF, JPG, PNG · 5 MB max</p>
          </>
        )}

        {status === "uploading" && (
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-background">
            <div
              className="h-full bg-primary-gradient transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </label>
    </div>
  );
}
