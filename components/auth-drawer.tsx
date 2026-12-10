"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { motion } from "framer-motion";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
} from "@/components/ui/drawer";
import Field from "@/components/ui/field";
import { FormError } from "@/components/auth/auth-shell";
import { useAuth } from "@/contexts/auth-context";
import { useAuthDrawer } from "@/contexts/auth-drawer-context";
import {
  registerCustomer,
  verifyCustomerCode,
  resendCustomerVerification,
  checkCustomerEmailExists,
} from "@/lib/api/customer-auth";
import { cn } from "@/lib/utils";

const EMPTY_SIGNUP = {
  firstName: "",
  middleName: "",
  lastName: "",
  phone: "",
  email: "",
  password: "",
  confirmPassword: "",
};

export default function AuthDrawer() {
  const { isOpen, view, setView, close } = useAuthDrawer();
  // Carried across the switch from "verify" to "sign in", so a newly verified
  // customer finds their email already filled in.
  const [prefillEmail, setPrefillEmail] = useState("");

  return (
    <Drawer
      open={isOpen}
      onOpenChange={(open) => (open ? undefined : close())}
      direction="bottom"
    >
      <DrawerContent>
        {/* Keyed by view: switching tabs (or reopening, which remounts the
            content) starts from a clean form without resetting in an effect. */}
        <div className="mx-auto w-full max-w-xl">
          <DrawerForms
            key={view}
            view={view}
            setView={setView}
            close={close}
            prefillEmail={prefillEmail}
            onVerified={(email) => {
              setPrefillEmail(email);
              setView("signin");
            }}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}

function DrawerForms({
  view,
  setView,
  close,
  prefillEmail,
  onVerified,
}: {
  view: "signin" | "signup";
  setView: (v: "signin" | "signup") => void;
  close: () => void;
  prefillEmail: string;
  onVerified: (email: string) => void;
}) {
  const { login } = useAuth();
  const [step, setStep] = useState<"form" | "verify">("form");
  const [signin, setSignin] = useState({ email: prefillEmail, password: "" });
  const [signup, setSignup] = useState(EMPTY_SIGNUP);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  /** Set when signup finds the email already belongs to a staff-created
   *  Customer record — shown as a "claim your account" nudge instead of
   *  letting registerCustomer() fail on a duplicate-email error. */
  const [existingAccountEmail, setExistingAccountEmail] = useState<
    string | null
  >(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(signin.email, signin.password);
      toast.success("Signed in.");
      close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setExistingAccountEmail(null);
    if (signup.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (signup.password !== signup.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const exists = await checkCustomerEmailExists(signup.email);
      if (exists) {
        setExistingAccountEmail(signup.email);
        return;
      }
      await registerCustomer({
        firstName: signup.firstName,
        middleName: signup.middleName || undefined,
        lastName: signup.lastName || undefined,
        phone: signup.phone,
        email: signup.email,
        password: signup.password,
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
      await verifyCustomerCode({ email: signup.email, code });
      toast.success("Email verified — you can now sign in.");
      onVerified(signup.email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid or expired code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendCustomerVerification(signup.email);
      toast.success("Verification code resent.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not resend code.",
      );
    } finally {
      setResending(false);
    }
  };

  const setUp =
    (k: keyof typeof EMPTY_SIGNUP) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setSignup((f) => ({ ...f, [k]: e.target.value }));

  if (step === "verify") {
    return (
      <>
        <DrawerHeader>
          <DrawerTitle className="font-serif text-[1.9rem] leading-tight font-light">
            Check your <em>inbox</em>
          </DrawerTitle>
          <DrawerDescription>
            We sent a 6-digit code to{" "}
            <span className="text-foreground">{signup.email}</span>.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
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
            <button
              type="submit"
              disabled={submitting}
              className="pill pill-forest w-full disabled:opacity-70"
            >
              <span>{submitting ? "Verifying…" : "Verify email"}</span>
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="ui-caps inline-flex min-h-11 items-center justify-center text-text-2 transition-colors hover:text-foreground disabled:opacity-60"
            >
              {resending ? "Resending…" : "Resend code"}
            </button>
          </form>
        </DrawerBody>
      </>
    );
  }

  return (
    <>
      <DrawerHeader>
        <div
          role="tablist"
          aria-label="Account"
          className="mb-5 flex w-fit gap-1 rounded-full bg-muted p-1"
        >
          {(["signin", "signup"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={cn(
                "chip",
                view === v ? "text-paper" : "text-text-2 hover:text-foreground",
              )}
            >
              {view === v && (
                <motion.span
                  layoutId="drawer-tab"
                  className="absolute inset-0 rounded-full bg-forest-900"
                  transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                />
              )}
              <span className="relative">
                {v === "signin" ? "Sign in" : "Create account"}
              </span>
            </button>
          ))}
        </div>
        <DrawerTitle className="font-serif text-[1.9rem] leading-tight font-light">
          {view === "signin" ? (
            <>
              Welcome <em>back</em>
            </>
          ) : (
            <>
              Join <em>El-Moore</em>
            </>
          )}
        </DrawerTitle>
        <DrawerDescription>
          {view === "signin"
            ? "Sign in to save favourites and track your inspections."
            : "Save favourites, request inspections and track your investments."}
        </DrawerDescription>
      </DrawerHeader>

      <DrawerBody>
        {view === "signin" ? (
          <form onSubmit={handleSignIn} className="flex flex-col gap-7">
            <Field label="Email">
              {(p) => (
                <input
                  {...p}
                  type="email"
                  required
                  autoComplete="email"
                  value={signin.email}
                  onChange={(e) =>
                    setSignin((f) => ({ ...f, email: e.target.value }))
                  }
                  className="field"
                />
              )}
            </Field>
            <Field label="Password">
              {(p) => (
                <input
                  {...p}
                  type="password"
                  required
                  autoComplete="current-password"
                  value={signin.password}
                  onChange={(e) =>
                    setSignin((f) => ({ ...f, password: e.target.value }))
                  }
                  className="field"
                />
              )}
            </Field>
            {error && <FormError>{error}</FormError>}
            <button
              type="submit"
              disabled={submitting}
              className="pill pill-forest w-full disabled:opacity-70"
            >
              <span>{submitting ? "Signing in…" : "Sign in"}</span>
            </button>
            <Link
              href="/forgot-password"
              onClick={close}
              className="text-center text-callout text-text-2 underline-offset-4 hover:text-foreground hover:underline"
            >
              Forgot password?
            </Link>
          </form>
        ) : (
          <form
            onSubmit={handleSignUp}
            className="grid grid-cols-2 gap-x-5 gap-y-7"
          >
            <Field label="First name">
              {(p) => (
                <input
                  {...p}
                  required
                  autoComplete="given-name"
                  value={signup.firstName}
                  onChange={setUp("firstName")}
                  className="field"
                />
              )}
            </Field>
            <Field label="Last name">
              {(p) => (
                <input
                  {...p}
                  required
                  autoComplete="family-name"
                  value={signup.lastName}
                  onChange={setUp("lastName")}
                  className="field"
                />
              )}
            </Field>
            <Field label="Middle name" hint="Optional" className="col-span-2">
              {(p) => (
                <input
                  {...p}
                  autoComplete="additional-name"
                  value={signup.middleName}
                  onChange={setUp("middleName")}
                  className="field"
                />
              )}
            </Field>
            <Field label="Email" className="col-span-2">
              {(p) => (
                <input
                  {...p}
                  type="email"
                  required
                  autoComplete="email"
                  value={signup.email}
                  onChange={setUp("email")}
                  className="field"
                />
              )}
            </Field>
            <Field label="Phone" className="col-span-2">
              {(p) => (
                <input
                  {...p}
                  type="tel"
                  required
                  autoComplete="tel"
                  value={signup.phone}
                  onChange={setUp("phone")}
                  placeholder="080…"
                  className="field"
                />
              )}
            </Field>
            <Field label="Password" hint="At least 8 characters">
              {(p) => (
                <input
                  {...p}
                  type="password"
                  required
                  autoComplete="new-password"
                  value={signup.password}
                  onChange={setUp("password")}
                  className="field"
                />
              )}
            </Field>
            <Field label="Confirm password">
              {(p) => (
                <input
                  {...p}
                  type="password"
                  required
                  autoComplete="new-password"
                  value={signup.confirmPassword}
                  onChange={setUp("confirmPassword")}
                  className="field"
                />
              )}
            </Field>

            {existingAccountEmail && (
              <div
                role="status"
                className="col-span-2 border-l-2 border-gold py-1 pl-3 text-callout leading-relaxed text-text-2"
              >
                An account already exists for{" "}
                <span className="text-foreground">{existingAccountEmail}</span>{" "}
                — if you&apos;ve purchased a property with us before, it may
                already be set up for you.{" "}
                <Link
                  href={`/claim-account?email=${encodeURIComponent(existingAccountEmail)}`}
                  onClick={close}
                  className="text-foreground underline underline-offset-4"
                >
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
            <button
              type="submit"
              disabled={submitting}
              className="pill pill-forest col-span-2 w-full disabled:opacity-70"
            >
              <span>{submitting ? "Creating account…" : "Create account"}</span>
            </button>
          </form>
        )}
      </DrawerBody>
    </>
  );
}
