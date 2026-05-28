import { useEffect, useMemo, useRef, useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  Search,
  Pill,
  CalendarClock,
  Phone,
  LifeBuoy,
} from "lucide-react";
import { Link } from "@tanstack/react-router";

/**
 * Production-ready chatbot scaffold.
 *
 * - Conversation UI with role-aware bubbles and timestamps.
 * - Quick actions (find aidant, medication, appointment, emergency).
 * - Suggested healthcare FAQs as starter prompts.
 * - Pluggable `replyEngine` — swap the local mock for a real call to
 *   POST /chat (Spring AI / OpenAI) without touching the UI.
 */

type Role = "bot" | "user";
interface Message {
  role: Role;
  text: string;
  at: number;
  cta?: { label: string; to: string };
}

interface QuickAction {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  prompt: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { icon: Search, label: "Trouver un aidant", prompt: "Je cherche un aidant disponible près de chez moi." },
  { icon: Pill, label: "Rappel médicament", prompt: "Comment configurer un rappel de médicament ?" },
  { icon: CalendarClock, label: "Prendre RDV", prompt: "Je voudrais prendre un rendez-vous pour une visite." },
  { icon: LifeBuoy, label: "Urgence", prompt: "Que faire en cas d'urgence médicale ?" },
];

const FAQ_SUGGESTIONS = [
  "Comment vérifier qu'un aidant est certifié ?",
  "Quels sont les tarifs des interventions ?",
  "Comment annuler une demande en cours ?",
];

// Lightweight rule-based engine — replace with a real LLM call later.
function localReplyEngine(text: string): Omit<Message, "at" | "role"> {
  const t = text.toLowerCase();
  if (/(urgence|samu|15|sos|grave|malaise)/.test(t)) {
    return {
      text:
        "En cas d'urgence vitale, composez le 15 (SAMU) immédiatement. Notre plateforme n'est pas un service d'urgence. Souhaitez-vous que je localise un aidant proche en complément ?",
      cta: { label: "Voir les aidants", to: "/aidants" },
    };
  }
  if (/(aidant|infirmier|soin|garde|trouver|cherche)/.test(t)) {
    return {
      text:
        "Tous nos aidants sont vérifiés (CIN + diplôme) avant publication. Vous pouvez filtrer par ville, spécialité et disponibilité.",
      cta: { label: "Parcourir les aidants", to: "/aidants" },
    };
  }
  if (/(rdv|rendez-vous|réserver|reserver|booking|réservation)/.test(t)) {
    return {
      text:
        "Pour réserver, ouvrez le profil d'un aidant puis cliquez sur Réserver. Vous choisissez date, horaire et durée — l'aidant confirme sous 24h.",
      cta: { label: "Réserver maintenant", to: "/aidants" },
    };
  }
  if (/(médicament|medicament|pilule|rappel|traitement)/.test(t)) {
    return {
      text:
        "Demandez à votre aidant d'activer le suivi de traitement lors de l'intervention. Une fonctionnalité de rappels automatiques arrive prochainement.",
    };
  }
  if (/(prix|tarif|coût|cout|facture)/.test(t)) {
    return {
      text:
        "Les tarifs varient selon la spécialité et la durée. Une estimation est affichée avant la confirmation de votre réservation.",
      cta: { label: "Voir les services", to: "/services" },
    };
  }
  if (/(annul|stop|résili|resili)/.test(t)) {
    return {
      text:
        "Vous pouvez annuler depuis votre tableau de bord, onglet Demandes. L'annulation est gratuite tant que l'aidant n'a pas confirmé.",
    };
  }
  if (/(bonjour|salut|hello|hi|bonsoir)/.test(t)) {
    return {
      text: "Bonjour 👋 Je suis l'assistant AMANAH. Comment puis-je vous aider aujourd'hui ?",
    };
  }
  return {
    text:
      "Merci pour votre message. Un conseiller humain peut prendre le relais via la page Contact. En attendant, je peux vous orienter vers nos aidants vérifiés.",
    cta: { label: "Contacter l'équipe", to: "/contact" },
  };
}

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      text:
        "Bonjour 👋 Je suis l'assistant AMANAH. Posez-moi une question ou choisissez une action rapide ci-dessous.",
      at: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const showSuggestions = useMemo(() => messages.length <= 1, [messages.length]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { role: "user", text: trimmed, at: Date.now() }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const reply = localReplyEngine(trimmed);
      setMessages((m) => [...m, { role: "bot", at: Date.now(), ...reply }]);
      setTyping(false);
    }, 550);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir le chat"
        className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-glow hover:scale-105 transition-transform"
      >
        <MessageCircle className="h-6 w-6" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 flex h-[32rem] w-[24rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-glow">
      <header className="flex items-center justify-between border-b border-border bg-background/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary-gradient text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Assistant AMANAH</p>
            <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> En ligne · réponses instantanées
            </p>
          </div>
        </div>
        <button
          onClick={() => setOpen(false)}
          aria-label="Fermer"
          className="grid h-8 w-8 place-items-center rounded-full border border-border text-foreground hover:border-primary hover:text-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="grid grid-cols-4 gap-2 border-b border-border bg-background/30 px-3 py-3">
        {QUICK_ACTIONS.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => send(a.prompt)}
            className="flex flex-col items-center gap-1 rounded-xl border border-border bg-surface px-2 py-2 text-[10px] font-medium text-foreground/80 hover:border-primary hover:text-primary"
          >
            <a.icon className="h-4 w-4" />
            <span className="leading-tight text-center">{a.label}</span>
          </button>
        ))}
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[85%] rounded-2xl px-3 py-2 text-xs ${
              m.role === "user"
                ? "ml-auto bg-primary text-primary-foreground"
                : "bg-background text-foreground"
            }`}
          >
            <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
            {m.cta && (
              <Link
                to={m.cta.to}
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
              >
                {m.cta.label} →
              </Link>
            )}
          </div>
        ))}
        {typing && (
          <div className="max-w-[60%] rounded-2xl bg-background px-3 py-2 text-xs text-muted-foreground">
            <span className="inline-flex gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
            </span>
          </div>
        )}
        {showSuggestions && (
          <div className="pt-1">
            <p className="mb-2 text-[10px] uppercase tracking-wider text-muted-foreground">
              Questions fréquentes
            </p>
            <div className="flex flex-col gap-1.5">
              {FAQ_SUGGESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="rounded-xl border border-border bg-background px-3 py-2 text-left text-xs text-foreground/80 hover:border-primary hover:text-primary"
                >
                  {q}
                </button>
              ))}
            </div>
            <a
              href="tel:15"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500 hover:text-white"
            >
              <Phone className="h-3.5 w-3.5" /> Urgence vitale — appeler le 15
            </a>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-border bg-background/60 px-3 py-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Posez votre question..."
          className="flex-1 rounded-full border border-border bg-surface px-4 py-2 text-xs text-foreground outline-none focus:border-primary"
        />
        <button
          type="submit"
          aria-label="Envoyer"
          className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground hover:scale-105 transition-transform"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
