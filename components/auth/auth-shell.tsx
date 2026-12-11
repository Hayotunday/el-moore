"use client";

import { useRef, type ReactNode } from "react";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import RevealImage from "@/components/motion/reveal-image";
import FadeUp from "@/components/motion/fade-up";
import { useDarkUnderNav } from "@/components/nav-theme";
import { cn } from "@/lib/utils";
import { photos, type BrandPhoto } from "@/lib/photos";

/**
 * Account pages: a graded photograph with a brand line on the left (desktop),
 * the form on forest on the right. One quiet column — no cards.
 */
export function AuthShell({
  image = photos.residenceDriveway,
  panel,
  children,
}: {
  image?: BrandPhoto;
  /** Display lines set over the photograph. */
  panel: ReactNode[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  useDarkUnderNav(ref);

  return (
    <section
      ref={ref}
      className="theme-dark -mt-(--nav-h) grid min-h-svh bg-background pt-(--nav-h) text-foreground lg:grid-cols-2"
    >
      <div className="relative hidden lg:block">
        <RevealImage
          src={image.src}
          alt=""
          sizes="50vw"
          trigger="mount"
          direction="left"
          priority
          className="absolute inset-0"
          imgClassName="photo-grade"
        />
        <div className="absolute inset-0 bg-linear-to-t from-forest-950/85 via-forest-950/20 to-forest-950/10" />
        <div className="absolute inset-x-0 bottom-0 p-12 xl:p-16">
          <SectionLabel className="mb-6 text-ivory/80">El-Moore Members</SectionLabel>
          <RevealText
            trigger="mount"
            delay={0.4}
            lines={panel}
            className="display text-[min(clamp(calc(1rem_+_24px),4.2vw,4.25rem),var(--cap,100vw))] text-ivory"
          />
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-16 sm:px-10 lg:py-24">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </section>
  );
}

/** Heading block for one step of an auth flow; re-animates when `stepKey` changes. */
export function AuthStep({
  stepKey,
  label,
  title,
  intro,
  children,
}: {
  stepKey: string;
  label: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <FadeUp key={stepKey} trigger="mount" delay={0.15}>
      <SectionLabel className="mb-6">{label}</SectionLabel>
      <h1 className="font-serif text-[min(clamp(calc(1rem_+_16px),3.2vw,2.6rem),var(--cap,100vw))] leading-[1.08] font-light">{title}</h1>
      {intro && <p className="mt-4 text-body leading-relaxed text-text-2">{intro}</p>}
      {children && <div className="mt-10">{children}</div>}
    </FadeUp>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="border-l-2 border-destructive py-1 pl-3 text-callout leading-relaxed text-destructive">
      {children}
    </p>
  );
}

export function SubmitButton({
  busy,
  children,
  className,
}: {
  busy?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className={cn("pill pill-gold w-full disabled:cursor-wait disabled:opacity-70", className)}
    >
      <span>{children}</span>
    </button>
  );
}

export const authLink = "text-ivory underline decoration-ivory/40 underline-offset-4 transition-colors hover:decoration-ivory";
