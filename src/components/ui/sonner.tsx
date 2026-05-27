import { Toaster as Sonner, type ToasterProps } from "sonner";
import { CheckCircle2, AlertTriangle, Info, XCircle, Loader2 } from "lucide-react";

/**
 * AMANAH branded toast notifications.
 * - Glass surface with primary glow on success
 * - Pill shape, ample padding, brand typography
 * - Iconography aligned to brand (lucide, primary color)
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      position="top-right"
      gap={10}
      offset={20}
      closeButton
      visibleToasts={4}
      icons={{
        success: <CheckCircle2 className="h-5 w-5 text-primary" strokeWidth={2.25} />,
        error: <XCircle className="h-5 w-5 text-destructive" strokeWidth={2.25} />,
        warning: <AlertTriangle className="h-5 w-5 text-primary" strokeWidth={2.25} />,
        info: <Info className="h-5 w-5 text-primary" strokeWidth={2.25} />,
        loading: <Loader2 className="h-5 w-5 animate-spin text-primary" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: [
            "group pointer-events-auto w-full",
            "flex items-start gap-3 p-4 pr-10",
            "rounded-2xl border border-border/70",
            "bg-surface/95 backdrop-blur-xl",
            "shadow-[0_20px_60px_-20px_oklch(0_0_0_/_0.45)]",
            "text-foreground font-sans",
            "ring-1 ring-primary/5",
          ].join(" "),
          title: "font-display text-[15px] leading-snug text-foreground",
          description: "mt-0.5 text-[13px] leading-relaxed text-muted-foreground",
          icon: "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/12 [&>svg]:h-[18px] [&>svg]:w-[18px]",
          content: "flex-1 min-w-0",
          actionButton:
            "inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground shadow-glow hover:scale-[1.03] transition-transform",
          cancelButton:
            "inline-flex items-center rounded-full border border-border bg-background px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-primary/40",
          closeButton:
            "!left-auto !right-2 !top-2 !bg-transparent !border-none !text-muted-foreground hover:!text-foreground",
          success: "border-primary/30 ring-primary/10",
          error: "border-destructive/30 ring-destructive/10",
          warning: "border-primary/30 ring-primary/10",
          info: "border-border ring-primary/5",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
