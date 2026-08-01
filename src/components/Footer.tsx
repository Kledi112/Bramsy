import { Link } from "@tanstack/react-router";
import { BrandLogo } from "@/components/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-foreground text-white">
      <div className="container-page flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between">
        <Link to="/" className="shrink-0" aria-label="Bramsy home">
          <BrandLogo onDark className="h-9" />
        </Link>
        <p className="max-w-md text-sm text-white/70">
          The #1 SaaS platform for cross-marketing. Match complementary brands,
          launch partnerships, and grow shared commerce.
        </p>
        <div className="flex flex-wrap gap-5 text-sm text-white/80">
          <Link to="/how-it-works" className="hover:text-white">
            How it works
          </Link>
          <Link to="/pricing" className="hover:text-white">
            Pricing
          </Link>
          <Link to="/contact" className="hover:text-white">
            Contact
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page py-4 text-xs text-white/50">
          © {new Date().getFullYear()} Bramsy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
