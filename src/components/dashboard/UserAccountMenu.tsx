import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { CreditCard, LogOut, UserRound } from "lucide-react";
import { UserAvatar } from "@/components/dashboard/UserAvatar";
import { signOut } from "@/lib/auth";
import { cn } from "@/lib/utils";

type UserAccountMenuProps = {
  name: string;
  avatarUrl?: string | null;
  className?: string;
  avatarClassName?: string;
};

export function UserAccountMenu({
  name,
  avatarUrl,
  className,
  avatarClassName = "h-10 w-10 text-sm",
}: UserAccountMenuProps) {
  const navigate = useNavigate();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      setOpen(false);
      await navigate({ to: "/login" });
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div ref={rootRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        className="rounded-full outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Account menu"
        onClick={() => setOpen((value) => !value)}
      >
        <UserAvatar
          name={name}
          avatarUrl={avatarUrl}
          className={avatarClassName}
        />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute right-0 z-50 mt-2 min-w-[11.5rem] overflow-hidden rounded-xl border border-black/10 bg-white p-1 shadow-card"
        >
          <Link
            to="/dashboard/settings"
            search={{ tab: "profile" }}
            role="menuitem"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition hover:bg-black/[0.04]"
            onClick={() => setOpen(false)}
          >
            <UserRound
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            Profile
          </Link>
          <Link
            to="/dashboard/settings"
            search={{ tab: "billing" }}
            role="menuitem"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition hover:bg-black/[0.04]"
            onClick={() => setOpen(false)}
          >
            <CreditCard
              className="size-4 shrink-0 text-muted-foreground"
              aria-hidden
            />
            Billing
          </Link>
          <div className="mx-2.5 my-1 border-t border-black/10" role="separator" />
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-lg bg-red-50 px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-100 disabled:opacity-60"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
          >
            <LogOut className="size-4 shrink-0" aria-hidden />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
