"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Field from "@/components/ui/field";
import { AuthShell, AuthStep, FormError, SubmitButton, authLink } from "@/components/auth/auth-shell";
import {
  registerCustomer,
  verifyCustomerCode,
  resendCustomerVerification,
  checkCustomerEmailExists,
} from "@/lib/api/customer-auth";
import { photos } from "@/lib/photos";

type Step = "form" | "verify" | "done";

export default function SignUpPage() {
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  /** Set when signup finds the email already belongs to a staff-created
   *  Customer record — shown as a "claim your account" nudge instead of
   *  letting registerCustomer() fail on a duplicate-email error. */
  const [existingAccountEmail, setExistingAccountEmail] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setExistingAccountEmail(null);

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const exists = await checkCustomerEmailExists(form.email);
      if (exists) {
        setExistingAccountEmail(form.email);
        return;
      }
      await registerCustomer({
        firstName: form.firstName,
        middleName: form.middleName || undefined,
        lastName: form.lastName || undefined,
        phone: form.phone,
        email: form.email,
        password: form.password,
      });
      setStep("verify");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create account.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await verifyCustomerCode({ email: form.email, code });
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendCustomerVerification(form.email);
      toast.success("Verification code resent.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not resend code.",
      );
    } finally {
      setResending(false);
    }
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <AuthShell image={photos.residenceMarble} panel={["Own with", <em key="c">certainty</em>]}>
      {step === "form" && (
        <AuthStep
          stepKey="form"
          label="Create account"
          title={<>Join <em>El-Moore</em></>}
          intro="Save favourites, request inspections and track your investments in one place."
        >
          <form onSubmit={handleRegister} className="grid grid-cols-2 gap-x-5 gap-y-7">
            <Field label="First name">
              {(p) => <input {...p} required autoComplete="given-name" value={form.firstName} onChange={set("firstName")} className="field" />}
            </Field>
            <Field label="Last name">
              {(p) => <input {...p} required autoComplete="family-name" value={form.lastName} onChange={set("lastName")} className="field" />}
            </Field>
            <Field label="Middle name" hint="Optional" className="col-span-2">
              {(p) => <input {...p} autoComplete="additional-name" value={form.middleName} onChange={set("middleName")} className="field" />}
            </Field>
            <Field label="Email" className="col-span-2">
              {(p) => <input {...p} type="email" required autoComplete="email" value={form.email} onChange={set("email")} className="field" />}
            </Field>
            <Field label="Phone" className="col-span-2">
              {(p) => <input {...p} type="tel" required autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="080…" className="field" />}
            </Field>
            <Field label="Password" hint="At least 8 characters">
              {(p) => <input {...p} type="password" required autoComplete="new-password" value={form.password} onChange={set("password")} className="field" />}
            </Field>
            <Field label="Confirm password">
              {(p) => <input {...p} type="password" required autoComplete="new-password" value={form.confirmPassword} onChange={set("confirmPassword")} className="field" />}
            </Field>

            {existingAccountEmail && (
              <div role="status" className="col-span-2 border-l-2 border-gold py-1 pl-3 text-callout leading-relaxed text-text-2">
                An account already exists for <span className="text-ivory">{existingAccountEmail}</span> — if
                you&apos;ve purchased a property with us before, it may already be set up for you.{" "}
                <Link href={`/claim-account?email=${encodeURIComponent(existingAccountEmail)}`} className={authLink}>
                  Claim your account
                </Link>
                .
              </div>
            )}

            {error && (
              <div className="col-span-2">
                <FormError>{error}</FormError>
              </div>
            )}

            <SubmitButton busy={submitting} className="col-span-2">
              {submitting ? "Creating account…" : "Create account"}
            </SubmitButton>

            <p className="col-span-2 text-center text-callout text-text-2">
              Already a member?{" "}
              <Link href="/signin" className={authLink}>
                Sign in
              </Link>
            </p>
          </form>
        </AuthStep>
      )}

      {step === "verify" && (
        <AuthStep
          stepKey="verify"
          label="Verify email"
          title={<>Check your <em>inbox</em></>}
          intro={
            <>
              We sent a 6-digit code to <span className="text-ivory">{form.email}</span>.
            </>
          }
        >
          <form onSubmit={handleVerify} className="flex flex-col gap-7">
            <Field label="Verification code">
              {(p) => (
                <input
                  {...p}
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className="field numeral text-center text-[min(calc(1rem_+_9.6px),7vw)] tracking-[0.5em]"
                />
              )}
            </Field>

            {error && <FormError>{error}</FormError>}

            <SubmitButton busy={submitting}>{submitting ? "Verifying…" : "Verify email"}</SubmitButton>

            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="ui-caps inline-flex min-h-11 items-center justify-center text-text-2 transition-colors hover:text-ivory disabled:opacity-60"
            >
              {resending ? "Resending…" : "Resend code"}
            </button>
          </form>
        </AuthStep>
      )}

      {step === "done" && (
        <AuthStep
          stepKey="done"
          label="Verified"
          title={<>You&apos;re <em>in</em></>}
          intro="Your account is ready. Sign in with your email and password to continue."
        >
          <Link href="/signin" className="pill pill-gold w-full">
            Go to sign in
          </Link>
        </AuthStep>
      )}
    </AuthShell>
  );
}
