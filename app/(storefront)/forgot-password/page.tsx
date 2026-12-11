"use client";

import { useState } from "react";
import Link from "next/link";
import Field from "@/components/ui/field";
import { AuthShell, AuthStep, SubmitButton, authLink } from "@/components/auth/auth-shell";
import { photos } from "@/lib/photos";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <AuthShell image={photos.residenceDriveway} panel={["We'll get you", <em key="b">back in</em>]}>
      {!submitted ? (
        <AuthStep
          stepKey="form"
          label="Password reset"
          title={<>Reset your <em>password</em></>}
          intro="Self-service password reset isn't available yet — our support team can reset it for you directly."
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="flex flex-col gap-7"
          >
            <Field label="Your account email">
              {(p) => (
                <input {...p} type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
              )}
            </Field>
            <SubmitButton>Continue</SubmitButton>
            <p className="text-center text-callout text-text-2">
              Remembered it?{" "}
              <Link href="/signin" className={authLink}>
                Back to sign in
              </Link>
            </p>
          </form>
        </AuthStep>
      ) : (
        <AuthStep
          stepKey="contact"
          label="Next step"
          title={<>Contact our <em>support team</em></>}
          intro={
            <>
              Message our concierge team on WhatsApp or by email about{" "}
              <span className="text-ivory">{email}</span>. They&apos;ll verify your
              identity and reset your password directly.
            </>
          }
        >
          <div className="flex flex-col gap-3">
            <a href="https://wa.me/2348000000000" target="_blank" rel="noopener noreferrer" className="pill pill-gold w-full">
              Message on WhatsApp
            </a>
            <Link href="/helpdesk" className="pill pill-ghost w-full">
              Go to the helpdesk
            </Link>
          </div>
        </AuthStep>
      )}
    </AuthShell>
  );
}
