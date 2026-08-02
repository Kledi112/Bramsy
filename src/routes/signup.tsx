import { createFileRoute } from "@tanstack/react-router";
import { SignIn6 } from "@/components/ui/sign-in-6";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});

function SignupPage() {
  return (
    <div className="flex min-h-[70vh] w-full items-center justify-center px-6 py-12 pb-20">
      <div className="w-full max-w-3xl">
        <SignIn6 mode="signup" />
      </div>
    </div>
  );
}
