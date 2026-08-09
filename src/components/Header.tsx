import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { NAV_LINKS } from "@/lib/nav";

const SECTION_PATHS = new Set(NAV_LINKS.map((item) => item.to));

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const showAuth = SECTION_PATHS.has(pathname as (typeof NAV_LINKS)[number]["to"]);

  return (
    <header className="sticky top-0 z-50 h-[4.75rem] border-b border-transparent bg-background/80 backdrop-blur-md lg:h-[5rem]">
      {showAuth ? (
        <div className="container-page relative flex h-full items-center justify-between">
          <Link to="/" className="relative z-10 shrink-0" aria-label="Bramsy home">
            <BrandLogo className="h-10 sm:h-11" />
          </Link>

          <nav className="absolute top-1/2 left-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-4 xl:gap-6 lg:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-foreground xl:text-[15px]"
                activeProps={{ className: "text-primary" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="relative z-10 flex shrink-0 items-center gap-2">
            <div className="hidden items-center gap-2 lg:flex">
              <Link to="/login" className="btn-outline px-4 py-2 text-sm">
                Log In
              </Link>
              <Link to="/signup" className="btn-primary px-4 py-2 text-sm">
                Sign Up
              </Link>
            </div>

            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-foreground lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      ) : (
        <div className="container-page grid h-full items-center gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-10">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="shrink-0" aria-label="Bramsy home">
              <BrandLogo className="h-10 sm:h-11" />
            </Link>

            <button
              type="button"
              className="inline-flex items-center justify-center rounded-md p-2 text-foreground lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>

          <nav className="hidden w-full max-w-[720px] items-center justify-between justify-self-end gap-3 lg:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="whitespace-nowrap text-[14px] font-medium text-foreground/80 transition-colors hover:text-foreground xl:text-[15px]"
                activeProps={{ className: "text-primary" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}

      {open && (
        <div className="border-t border-border bg-background lg:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-foreground/90 hover:bg-muted"
                activeProps={{ className: "text-primary" }}
              >
                {item.label}
              </Link>
            ))}
            {showAuth && (
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="btn-outline w-full text-center"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="btn-primary w-full text-center"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
