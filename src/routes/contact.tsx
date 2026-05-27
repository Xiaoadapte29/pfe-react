import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PageHero } from "@/components/site/PageHero";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";

export const Route = createFileRoute("/contact")({
  component: ContactPage,
  head: () => ({
    meta: [
      { title: "Contact — AMANAH" },
      {
        name: "description",
        content:
          "Contactez l'équipe AMANAH pour demander un aidant ou poser vos questions sur nos services à domicile.",
      },
    ],
  }),
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHero
          eyebrow="Contactez-nous"
          title={["Parlons de", "votre besoin."]}
          sub="Notre équipe vous répond en français et en arabe, 7 jours sur 7. Décrivez-nous votre situation, nous vous proposons l'aidant idéal."
        />

        <section className="py-20 lg:py-28">
          <div className="mx-auto grid max-w-[1400px] gap-12 px-6 lg:grid-cols-[1fr_1.2fr] lg:px-10">
            <div className="space-y-8">
              {[
                { Icon: MapPin, title: "Adresse", text: "Casablanca, Maroc" },
                { Icon: Phone, title: "Téléphone", text: "+212 5 22 00 00 00" },
                { Icon: Mail, title: "Email", text: "contact@amanah.ma" },
              ].map(({ Icon, title, text }) => (
                <div
                  key={title}
                  className="flex items-start gap-5 rounded-2xl border border-border bg-surface p-6"
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-primary-gradient text-primary-foreground shadow-glow">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm uppercase tracking-widest text-muted-foreground">
                      {title}
                    </p>
                    <p className="mt-1 font-display text-2xl text-foreground">{text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="rounded-3xl border border-border bg-surface p-8 sm:p-10"
            >
              <h3 className="font-display text-3xl text-foreground">Envoyez-nous un message</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Nous vous répondons sous 24 heures.
              </p>

              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <Field label="Nom complet" name="name" />
                <Field label="Téléphone" name="phone" type="tel" />
                <Field label="Email" name="email" type="email" className="sm:col-span-2" />
                <Field label="Ville" name="city" />
                <Field label="Type de besoin" name="need" placeholder="Médical, quotidien..." />
              </div>
              <div className="mt-5">
                <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Message
                </label>
                <textarea
                  rows={5}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
                  placeholder="Décrivez votre besoin..."
                />
              </div>
              <button
                type="submit"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-[1.04]"
              >
                Envoyer la demande <ArrowUpRight className="h-4 w-4" />
              </button>
              {sent && (
                <p className="mt-4 text-sm text-primary">
                  ✓ Merci ! Nous vous recontacterons très bientôt.
                </p>
              )}
            </form>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={name}
        className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary"
      />
    </div>
  );
}
