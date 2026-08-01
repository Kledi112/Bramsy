import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 shadow-[var(--shadow-card)]">
        <div className="mb-6 flex items-center gap-2.5">
          <img src="/icon.png" alt="" className="h-8 w-8" />
          <span className="font-display text-xl font-bold">Bramsy</span>
        </div>
        <h1 className="font-display text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Start discovering complementary brand partners today.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">Full name</span>
            <input
              required
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none ring-primary/30 focus:ring-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">Work email</span>
            <input
              required
              type="email"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none ring-primary/30 focus:ring-2"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium">Password</span>
            <input
              required
              type="password"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 outline-none ring-primary/30 focus:ring-2"
            />
          </label>
          <button type="submit" className="btn-primary w-full">
            Sign Up
          </button>
        </form>

        {submitted && (
          <p className="mt-4 text-sm text-secondary" role="status">
            Auth is coming soon — this is a UI preview.
          </p>
        )}

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
