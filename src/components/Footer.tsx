import { Link } from "@tanstack/react-router";
import type { SVGProps } from "react";
import { BrandLogo } from "@/components/BrandLogo";

const LINK_COLUMNS = [
  [
    { to: "/how-it-works", label: "How it works" },
    { to: "/solutions", label: "Solutions" },
    { to: "/pricing", label: "Pricing" },
  ],
  [
    { to: "/about", label: "About us" },
    { to: "/why-bramsy", label: "Why Bramsy" },
    { to: "/contact", label: "Contact us" },
  ],
  [
    { to: "/login", label: "Log in" },
    { to: "/signup", label: "Sign up" },
  ],
] as const;

function IconFacebook(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M14 9h3V6h-3c-1.7 0-3 1.3-3 3v2H8v3h3v7h3v-7h2.6l.4-3H14V9z" />
    </svg>
  );
}

function IconX(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M17.5 4h2.3l-5 5.7L21 20h-5.2l-4.1-5.3L7 20H4.7l5.4-6.1L3.5 4H8.8l3.7 4.9L17.5 4zm-.8 14.4h1.3L7.9 5.5H6.5l10.2 12.9z" />
    </svg>
  );
}

function IconLinkedin(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M6.9 8.5H4.2V20h2.7V8.5zM5.6 4C4.6 4 3.8 4.8 3.8 5.8S4.6 7.6 5.6 7.6 7.3 6.8 7.3 5.8 6.5 4 5.6 4zM20 20h-2.7v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V20H10.7V8.5h2.6v1.6h.1c.4-.7 1.3-1.8 3.1-1.8 3.3 0 3.9 2.2 3.9 5V20z" />
    </svg>
  );
}

function IconInstagram(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 7.2A4.8 4.8 0 1 0 12 16.8 4.8 4.8 0 0 0 12 7.2zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2zm5.1-8.2a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 4.4c-2.1 0-2.3 0-3.1.1-.8 0-1.4.2-1.9.4-.5.2-.9.5-1.3.9-.4.4-.7.8-.9 1.3-.2.5-.3 1.1-.4 1.9 0 .8-.1 1-.1 3.1s0 2.3.1 3.1c0 .8.2 1.4.4 1.9.2.5.5.9.9 1.3.4.4.8.7 1.3.9.5.2 1.1.3 1.9.4.8 0 1 .1 3.1.1s2.3 0 3.1-.1c.8 0 1.4-.2 1.9-.4.5-.2.9-.5 1.3-.9.4-.4.7-.8.9-1.3.2-.5.3-1.1.4-1.9 0-.8.1-1 .1-3.1s0-2.3-.1-3.1c0-.8-.2-1.4-.4-1.9-.2-.5-.5-.9-.9-1.3-.4-.4-.8-.7-1.3-.9-.5-.2-1.1-.3-1.9-.4-.8 0-1-.1-3.1-.1zm0 1.5c2 0 2.3 0 3.1.1.7 0 1.2.2 1.4.3.4.1.6.3.9.6.3.3.5.5.6.9.1.2.3.7.3 1.4 0 .8.1 1 .1 3.1s0 2.3-.1 3.1c0 .7-.2 1.2-.3 1.4-.1.4-.3.6-.6.9-.3.3-.5.5-.9.6-.2.1-.7.3-1.4.3-.8 0-1 .1-3.1.1s-2.3 0-3.1-.1c-.7 0-1.2-.2-1.4-.3-.4-.1-.6-.3-.9-.6-.3-.3-.5-.5-.6-.9-.1-.2-.3-.7-.3-1.4 0-.8-.1-1-.1-3.1s0-2.3.1-3.1c0-.7.2-1.2.3-1.4.1-.4.3-.6.6-.9.3-.3.5-.5.9-.6.2-.1.7-.3 1.4-.3.8 0 1-.1 3.1-.1z" />
    </svg>
  );
}

function IconYoutube(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M22.5 7.2a3 3 0 0 0-2.1-2.1C18.7 4.6 12 4.6 12 4.6s-6.7 0-8.4.5A3 3 0 0 0 1.5 7.2 31.5 31.5 0 0 0 1 12a31.5 31.5 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.7.5 8.4.5 8.4.5s6.7 0 8.4-.5a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 23 12a31.5 31.5 0 0 0-.5-4.8zM10 15.2V8.8L15.5 12 10 15.2z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "Facebook", href: "#", Icon: IconFacebook },
  { label: "X", href: "#", Icon: IconX },
  { label: "LinkedIn", href: "#", Icon: IconLinkedin },
  { label: "Instagram", href: "#", Icon: IconInstagram },
  { label: "YouTube", href: "#", Icon: IconYoutube },
] as const;

export function Footer() {
  return (
    <footer className="flex min-h-[50vh] flex-col bg-[#111827] text-white">
      <div className="container-page flex flex-1 flex-col justify-center py-16 md:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_repeat(3,1fr)] lg:gap-10">
          <div className="space-y-3">
            <Link to="/" className="inline-block" aria-label="Bramsy home">
              <BrandLogo onDark className="h-10" />
            </Link>
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/80">
              Cross-marketing platform
            </p>
          </div>

          {LINK_COLUMNS.map((column, index) => (
            <nav
              key={index}
              className="flex flex-col gap-4"
              aria-label={`Footer links ${index + 1}`}
            >
              <span aria-hidden className="block h-[2px] w-8 bg-white/70" />
              {column.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-sm font-medium uppercase tracking-[0.14em] text-white transition-colors hover:text-white/70"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
      </div>

      <div className="container-page">
        <div className="border-t border-white/25" />
      </div>

      <div className="container-page flex flex-col items-center gap-6 py-10 md:py-12">
        <div className="flex items-center gap-4">
          {SOCIAL_LINKS.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              className="inline-flex size-10 items-center justify-center rounded-full border border-white/80 text-white transition-colors hover:border-white hover:bg-white/10"
            >
              <Icon className="size-4" />
            </a>
          ))}
        </div>
        <p className="text-xs text-white/70">
          © {new Date().getFullYear()} Bramsy. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
