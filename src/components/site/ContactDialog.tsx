import { useEffect, useState } from "react";
import { Phone, MessageSquare, X, Send, Copy, CheckCheck } from "lucide-react";
import { toast } from "sonner";

export type ContactMode = "call" | "message";

interface Props {
  open: boolean;
  mode: ContactMode;
  name: string;
  phone?: string;
  onClose: () => void;
}

function fakePhoneFor(name: string) {
  // Deterministic pseudo-Moroccan mobile based on name
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 100000000;
  const s = String(h).padStart(8, "0");
  return `+212 6${s.slice(0, 2)} ${s.slice(2, 4)} ${s.slice(4, 6)} ${s.slice(6, 8)}`;
}

export function ContactDialog({ open, mode, name, phone, onClose }: Props) {
  const tel = phone ?? fakePhoneFor(name);
  const [msg, setMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [history, setHistory] = useState<{ at: string; text: string; who: "me" | "them" }[]>([]);

  useEffect(() => {
    if (open) {
      setMsg("");
      setCopied(false);
      setHistory([
        {
          at: new Date(Date.now() - 600000).toISOString(),
          who: "them",
          text: `Bonjour, c'est ${name}. Je suis disponible pour répondre à vos questions.`,
        },
      ]);
    }
  }, [open, name]);

  if (!open) return null;

  const send = () => {
    if (!msg.trim()) return;
    setSending(true);
    const text = msg.trim();
    setHistory((h) => [...h, { at: new Date().toISOString(), who: "me", text }]);
    setMsg("");
    setTimeout(() => {
      setHistory((h) => [
        ...h,
        {
          at: new Date().toISOString(),
          who: "them",
          text: "Bien reçu, merci ! Je vous réponds rapidement.",
        },
      ]);
      setSending(false);
      toast.success(`Message envoyé à ${name}`);
    }, 900);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(tel.replace(/\s/g, ""));
      setCopied(true);
      toast.success("Numéro copié");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Impossible de copier");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-background/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-border bg-surface p-7 shadow-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-border hover:border-primary hover:text-primary"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-gradient text-sm font-bold text-primary-foreground">
            {name
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </span>
          <div>
            <p className="font-display text-xl">{name}</p>
            <p className="text-xs text-muted-foreground">Aidant AMANAH · vérifié</p>
          </div>
        </div>

        {mode === "call" ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-border bg-background p-5 text-center">
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                Numéro direct
              </p>
              <p className="mt-2 font-display text-2xl text-foreground">{tel}</p>
            </div>
            <div className="flex gap-3">
              <a
                href={`tel:${tel.replace(/\s/g, "")}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-glow"
              >
                <Phone className="h-4 w-4" /> Appeler maintenant
              </a>
              <button
                onClick={copy}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-3.5 text-sm font-semibold hover:border-primary hover:text-primary"
              >
                {copied ? <CheckCheck className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Appel privé · le numéro AMANAH route l'appel sans révéler vos coordonnées.
            </p>
          </div>
        ) : (
          <div className="mt-6">
            <div className="h-64 space-y-3 overflow-y-auto rounded-2xl border border-border bg-background p-4">
              {history.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.who === "me" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                      m.who === "me"
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface text-foreground"
                    }`}
                  >
                    {m.text}
                    <p
                      className={`mt-1 text-[10px] ${
                        m.who === "me" ? "text-primary-foreground/70" : "text-muted-foreground"
                      }`}
                    >
                      {new Date(m.at).toLocaleTimeString("fr-FR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="mt-3 flex items-center gap-2"
            >
              <input
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Écrivez votre message…"
                className="flex-1 rounded-full border border-border bg-background px-5 py-3 text-sm outline-none focus:border-primary"
              />
              <button
                type="submit"
                disabled={sending || !msg.trim()}
                className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow disabled:opacity-50"
                aria-label="Envoyer"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <MessageSquare className="h-3 w-3" /> Conversation chiffrée · réponse moyenne en 4 min
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
