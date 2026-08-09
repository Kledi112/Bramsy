export const NAV_LINKS = [
  { to: "/how-it-works", label: "How it works", hash: "how-it-works" },
  { to: "/solutions", label: "Solutions", hash: "solutions" },
  { to: "/about", label: "About", hash: "about" },
  { to: "/why-bramsy", label: "Why Bramsy", hash: "why-bramsy" },
  { to: "/pricing", label: "Pricing", hash: "pricing" },
  { to: "/contact", label: "Contact Us", hash: "contact" },
] as const;

export type NavLink = (typeof NAV_LINKS)[number];
