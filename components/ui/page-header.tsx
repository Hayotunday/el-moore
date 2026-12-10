"use client";

import type { ReactNode } from "react";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import FadeUp from "@/components/motion/fade-up";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  label: string;
  /** One entry per line; wrap emphasised words in <em>. */
  title: ReactNode[];
  intro?: ReactNode;
  /** Right-hand slot — a count, an action. Bottom-aligned with the title. */
  aside?: ReactNode;
  /** "display" for marketing pages, "headline" for working pages. */
  size?: "display" | "headline";
  className?: string;
}

/**
 * Editorial page header: (LABEL), a masked headline, a short intro and an
 * optional right-hand slot. Inherits light/dark from the surrounding theme.
 */
export default function PageHeader({
  label,
  title,
  intro,
  aside,
  size = "headline",
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("grid gap-8 lg:grid-cols-12 lg:items-end", className)}>
      <div className="lg:col-span-8">
        <SectionLabel className="mb-6">{label}</SectionLabel>
        <RevealText
          as="h1"
          trigger="mount"
          lines={title}
          className={cn(
            size === "display"
              ? "display text-[min(clamp(calc(1rem_+_28px),6vw,5.5rem),var(--cap,100vw))]"
              : "display text-[min(clamp(calc(1rem_+_20px),4.2vw,3.75rem),var(--cap,100vw))]",
          )}
        />
        {intro && (
          <FadeUp trigger="mount" delay={0.25}>
            <p className="body-editorial mt-6 max-w-[52ch]">{intro}</p>
          </FadeUp>
        )}
      </div>
      {aside && (
        <FadeUp trigger="mount" delay={0.35} className="lg:col-span-4 lg:justify-self-end">
          {aside}
        </FadeUp>
      )}
    </header>
  );
}
