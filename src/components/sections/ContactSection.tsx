import { useState, type FormEvent } from "react";
import { Mail, MapPin, MessageCircle } from "lucide-react";

export function ContactSection({ id = "contact" }: { id?: string }) {
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id={id} className="section-y bg-background">
      <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <span className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">
            Contact us
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Let&apos;s talk partnerships
          </h2>
          <p className="mt-3 text-muted-foreground">
            Tell us about your brand and we&apos;ll help you find the right complementary matches.
          </p>

          <ul className="mt-8 space-y-4 text-sm">
            <li className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Mail size={18} />
              </span>
              hello@bramsy.com
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <MessageCircle size={18} />
              </span>
              Response within 1 business day
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <MapPin size={18} />
              </span>
              Remote-first · Global brands welcome
            </li>
          </ul>
        </div>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium">Name</span>
              <input
                required
                name="name"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none ring-primary/30 focus:ring-2"
                placeholder="Alex Morgan"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium">Work email</span>
              <input
                required
                type="email"
                name="email"
                className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none ring-primary/30 focus:ring-2"
                placeholder="alex@brand.com"
              />
            </label>
          </div>
          <label className="mt-4 block text-sm">
            <span className="mb-1.5 block font-medium">Brand / company</span>
            <input
              required
              name="company"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none ring-primary/30 focus:ring-2"
              placeholder="Natural Lab"
            />
          </label>
          <label className="mt-4 block text-sm">
            <span className="mb-1.5 block font-medium">How can we help?</span>
            <textarea
              required
              name="message"
              rows={4}
              className="w-full resize-y rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none ring-primary/30 focus:ring-2"
              placeholder="We're looking for complementary F&B partners in Europe…"
            />
          </label>

          <button type="submit" className="btn-primary mt-6 w-full sm:w-auto">
            Send message
          </button>

          {submitted && (
            <p className="mt-4 text-sm font-medium text-primary" role="status">
              Thanks — we&apos;ll be in touch shortly.
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
