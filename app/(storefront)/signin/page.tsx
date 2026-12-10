"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import Field from "@/components/ui/field";
import { AuthShell, AuthStep, FormError, SubmitButton, authLink } from "@/components/auth/auth-shell";
import { useAuth } from "@/contexts/auth-context";

function SignInContent() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success("Signed in.");
      router.push(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell panel={["Welcome", <em key="b">back</em>]}>
      <AuthStep
        stepKey="signin"
        label="Sign in"
        title={<>Your <em>portfolio</em>, where you left it</>}
        intro="Sign in to save favourites and track your inspections."
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-7">
          <Field label="Email">
            {(p) => (
              <input {...p} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
            )}
          </Field>
          <Field label="Password">
            {(p) => (
              <input {...p} type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
            )}
          </Field>

          {error && <FormError>{error}</FormError>}

          <SubmitButton busy={submitting}>{submitting ? "Signing in…" : "Sign in"}</SubmitButton>

          <div className="flex items-center justify-between text-callout text-text-2">
            <Link href="/forgot-password" className={authLink}>
              Forgot password?
            </Link>
            <span>
              New here?{" "}
              <Link href="/signup" className={authLink}>
                Create an account
              </Link>
            </span>
          </div>
        </form>
      </AuthStep>
    </AuthShell>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInContent />
    </Suspense>
  );
}
