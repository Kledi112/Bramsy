import { Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AnimatePresence } from "motion/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BramsyLoadingOverlay } from "@/components/BramsyLoader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn, signUp } from "@/lib/auth";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.31 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

const proof = [
  {
    initials: "JD",
    src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&facepad=2&w=80&h=80&q=80",
  },
  {
    initials: "MK",
    src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&facepad=2&w=80&h=80&q=80",
  },
  {
    initials: "AR",
    src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&facepad=2&w=80&h=80&q=80",
  },
];

type SignIn6Props = {
  mode?: "signin" | "signup";
};

export function SignIn6({ mode = "signin" }: SignIn6Props) {
  const navigate = useNavigate();
  const isSignup = mode === "signup";
  const idPrefix = isSignup ? "su" : "ss";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setPending(true);

    try {
      if (isSignup) {
        await signUp({ fullName, email, password });
        setSuccess("Account created. You’re signed in.");
      } else {
        await signIn({ email, password });
        setSuccess("Signed in successfully.");
      }
      await navigate({ to: "/dashboard" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  };

  return (
    <>
    <AnimatePresence>
      {pending ? (
        <BramsyLoadingOverlay
          key="auth-loader"
          label={isSignup ? "Creating your account" : "Signing you in"}
        />
      ) : null}
    </AnimatePresence>
    <Card className="grid w-full gap-0 overflow-hidden p-0 shadow-[var(--shadow-card)] md:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-b from-primary to-primary/80 p-10 text-primary-foreground md:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-primary-foreground/10 blur-3xl" />

        <h2 className="relative mt-auto max-w-[16ch] text-[26px] leading-[1.15] font-semibold tracking-tight text-balance">
          {isSignup
            ? "Discover brands that grow with yours."
            : "Where complementary brands connect."}
        </h2>

        <div className="relative mt-8 flex items-center gap-3">
          <div className="flex -space-x-2.5">
            {proof.map((p) => (
              <Avatar key={p.initials} className="size-7 ring-2 ring-primary/60">
                <AvatarImage src={p.src} alt="" className="object-cover" />
                <AvatarFallback className="bg-primary-foreground text-[10px] font-medium text-primary">
                  {p.initials}
                </AvatarFallback>
              </Avatar>
            ))}
          </div>
          <span className="text-xs text-primary-foreground/85">
            Join brands already matching on Bramsy
          </span>
        </div>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-col justify-center gap-5 p-8"
        noValidate
      >
        <div className="flex flex-col gap-1">
          <span className="text-lg font-semibold">
            {isSignup ? "Create your account" : "Welcome back"}
          </span>
          <span className="text-xs text-muted-foreground">
            {isSignup
              ? "Start discovering complementary brand partners today."
              : "Log in to continue matching with complementary brands."}
          </span>
        </div>

        <Button type="button" variant="outline" className="w-full justify-center gap-2">
          <GoogleIcon />
          Continue with Google
        </Button>

        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <span className="text-[11px] text-muted-foreground uppercase">or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        <div className="flex flex-col gap-3">
          {isSignup && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${idPrefix}-name`} className="text-xs">
                Full name
              </Label>
              <Input
                id={`${idPrefix}-name`}
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                autoComplete="name"
                maxLength={100}
                title="Letters, spaces, hyphens, and apostrophes only"
              />
            </div>
          )}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${idPrefix}-email`} className="text-xs">
              {isSignup ? "Work email" : "Email"}
            </Label>
            <Input
              id={`${idPrefix}-email`}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@brand.com"
              autoComplete="email"
              maxLength={255}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor={`${idPrefix}-password`} className="text-xs">
                Password
              </Label>
              {!isSignup && (
                <a
                  href="#"
                  className="text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Forgot?
                </a>
              )}
            </div>
            <Input
              id={`${idPrefix}-password`}
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8–12 characters"
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={8}
              maxLength={12}
            />
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={pending}>
          {pending
            ? isSignup
              ? "Creating account…"
              : "Signing in…"
            : isSignup
              ? "Sign up"
              : "Sign in"}
        </Button>

        {error && (
          <p className="text-center text-xs text-red-600" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="text-center text-xs text-secondary" role="status">
            {success}
          </p>
        )}

        <p className="text-center text-xs text-muted-foreground">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-foreground hover:underline"
              >
                Log in
              </Link>
            </>
          ) : (
            <>
              No account?{" "}
              <Link
                to="/signup"
                className="font-medium text-foreground hover:underline"
              >
                Sign up
              </Link>
            </>
          )}
        </p>
      </form>
    </Card>
    </>
  );
}

export default SignIn6;
