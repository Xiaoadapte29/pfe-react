import { useState } from "react";
import { MessageCircle, X, Send, Sparkles } from "lucide-react";

/**
 * Chatbot placeholder — visual + structural scaffolding so the team can
 * later wire it to an LLM endpoint (e.g. POST /chat) without redesigning.
 * Currently echoes a canned reply locally.
 */
export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: "bot" | "user"; text: string }[]>([
    { role: "bot", text: "Bonjour 👋 — comment puis-je vous aider à trouver un aidant ?" },
  ]);
  const [input, setInput] = useState("");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    // Placeholder reply — replace with API call later.
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          text:
            "Merci pour votre message. Un assistant intelligent prendra bientôt le relais. En attendant, consultez nos aidants vérifiés sur la page Aidants.",
        },
      ]);
    }, 600);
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
    <div className="fixed bottom-6 right-6 z-40 flex h-[28rem] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-glow">
      <header className="flex items-center justify-between border-b border-border bg-background/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-gradient text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Assistant AMANAH</p>
            <p className="text-[10px] text-muted-foreground">Réponses instantanées</p>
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
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs ${
              m.role === "user"
                ? "ml-auto bg-primary text-primary-foreground"
                : "bg-background text-foreground"
            }`}
          >
            {m.text}
          </div>
        ))}
      </div>
      <form onSubmit={send} className="flex items-center gap-2 border-t border-border bg-background/60 px-3 py-3">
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
