"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import Field from "@/components/ui/field";
import { AuthShell, AuthStep, FormError, SubmitButton, authLink } from "@/components/auth/auth-shell";
import { useAuth } from "@/contexts/auth-context";
import { checkCustomerEmailExists, claimCustomerAccount } from "@/lib/api/customer-auth";
import { photos } from "@/lib/photos";

type Step = "checking" | "email" | "claim" | "not-found";

/**
 * For a customer whose sales rep already created their record (email +
 * purchased property attached) before they ever signed up online — instead
 * of registering fresh, they set a password on the existing record here and
 * are signed straight in. Reached either directly, or via the "this email
 * already has an account" nudge on /signup with ?email= prefilled.
 */
function ClaimAccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledEmail = searchParams.get("email") || "";
  const { login } = useAuth();

  const [step, setStep] = useState<Step>(prefilledEmail ? "checking" : "email");
  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const checkEmail = async (candidate: string) => {
    setError(null);
    setChecking(true);
    try {
      const exists = await checkCustomerEmailExists(candidate);
      setStep(exists ? "claim" : "not-found");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check that email.");
      setStep("email");
    } finally {
      setChecking(false);
    }
  };

  // Skip the email-entry step entirely when arriving with ?email= already set.
  // (The initial step is already "checking", so state only changes once the
  // lookup resolves.)
  useEffect(() => {
    if (!prefilledEmail) return;
    let cancelled = false;
    checkCustomerEmailExists(prefilledEmail)
      .then((exists) => !cancelled && setStep(exists ? "claim" : "not-found"))
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Could not check that email.");
        setStep("email");
      });
    return () => {
      cancelled = true;
    };
  }, [prefilledEmail]);

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    await checkEmail(email);
  };

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setClaiming(true);
    try {
      await claimCustomerAccount({ email, password });
      await login(email, password);
      toast.success("Account claimed — welcome back.");
      router.push("/profile");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not claim this account.");
    } finally {
      setClaiming(false);
    }
  };

  const restart = () => {
    setStep("email");
    setError(null);
  };

  return (
    <AuthShell image={photos.residenceMarble} panel={["Your estate,", <em key="k">your keys</em>]}>
      {step === "checking" && (
        <div role="status" className="flex items-center gap-4 text-text-2">
          <span className="h-5 w-5 animate-spin rounded-full border border-hairline border-t-ivory" aria-hidden />
          Looking up your account…
        </div>
      )}

      {step === "email" && (
        <AuthStep
          stepKey="email"
          label="Claim account"
          title={<>Claim your <em>account</em></>}
          intro="If our sales team set up an account for you after a purchase, enter that email to get started."
        >
          <form onSubmit={handleCheckEmail} className="flex flex-col gap-7">
            <Field label="Email">
              {(p) => (
                <input {...p} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
              )}
            </Field>
            {error && <FormError>{error}</FormError>}
            <SubmitButton busy={checking}>{checking ? "Checking…" : "Continue"}</SubmitButton>
            <p className="text-center text-callout text-text-2">
              No purchase with us yet?{" "}
              <Link href="/signup" className={authLink}>
                Create an account
              </Link>
            </p>
          </form>
        </AuthStep>
      )}

      {step === "not-found" && (
        <AuthStep
          stepKey="not-found"
          label="No match"
          title={<>We couldn&apos;t find that <em>account</em></>}
          intro={
            <>
              There&apos;s no existing account for <span className="text-ivory">{email}</span>. If
              you&apos;re a new customer, create an account instead.
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <Link href="/signup" className="pill pill-gold w-full">
              Create an account
            </Link>
            <button type="button" onClick={restart} className="pill pill-ghost w-full">
              <span>Try a different email</span>
            </button>
          </div>
        </AuthStep>
      )}

      {step === "claim" && (
        <AuthStep
          stepKey="claim"
          label="Set password"
          title={<>Set your <em>password</em></>}
          intro={
            <>
              We found an account for <span className="text-ivory">{email}</span>. Set a password to
              finish claiming it.
            </>
          }
        >
          <form onSubmit={handleClaim} className="flex flex-col gap-7">
            <Field label="Password" hint="At least 8 characters">
              {(p) => (
                <input {...p} type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
              )}
            </Field>
            <Field label="Confirm password">
              {(p) => (
                <input {...p} type="password" required autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="field" />
              )}
            </Field>
            {error && <FormError>{error}</FormError>}
            <SubmitButton busy={claiming}>{claiming ? "Claiming account…" : "Claim account"}</SubmitButton>
            <button type="button" onClick={restart} className="ui-caps inline-flex min-h-11 items-center justify-center text-text-2 transition-colors hover:text-ivory">
              Not you? Use a different email
            </button>
          </form>
        </AuthStep>
      )}
    </AuthShell>
  );
}

export default function ClaimAccountPage() {
  return (
    <Suspense fallback={null}>
      <ClaimAccountContent />
    </Suspense>
  );
}
