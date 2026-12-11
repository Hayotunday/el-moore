"use client";

import { useState } from "react";
import { toast } from "sonner";
import { subscribe } from "@/lib/api/newsletter";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import FadeUp from "@/components/motion/fade-up";
import DrawLine from "@/components/motion/draw-line";

/**
 * `tone` follows the surface it sits on: gold Subscribe on dark pages (the
 * home page), brand forest on paper pages (the Blog), like Listings' buttons.
 */
export default function Newsletter({
  tone = "dark",
}: {
  tone?: "dark" | "light";
}) {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribing(true);
    try {
      await subscribe(email);
      toast.success("Subscribed — welcome to the Curator's Digest.");
      setEmail("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not subscribe.");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <section aria-label="Newsletter" className="container pt-12 pb-28 md:pb-36">
      <DrawLine className="mb-20" />
      <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <SectionLabel className="mb-8">Bi-weekly</SectionLabel>
          <RevealText
            lines={["The Curator's", <em key="d">Digest</em>]}
            className="display text-[min(clamp(calc(1rem_+_28px),6vw,5.5rem),var(--cap,100vw))]"
          />
        </div>
        <FadeUp delay={0.2} className="lg:col-span-5">
          <p className="body-editorial mb-8">
            Architectural and financial analysis of the Lagos and Abuja markets,
            straight to your inbox.
          </p>
          <form
            onSubmit={handleSubscribe}
            className="flex items-end gap-4 max-sm:flex-col max-sm:items-stretch"
          >
            <label className="flex-1">
              <span className="sr-only">Email address</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full border-b border-hairline bg-transparent py-3 text-[1.05rem] text-foreground transition-colors placeholder:text-text-3 focus:border-foreground focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={subscribing}
              className={`pill ${tone === "light" ? "pill-forest" : "pill-gold"}`}
            >
              <span>{subscribing ? "Subscribing…" : "Subscribe"}</span>
            </button>
          </form>
        </FadeUp>
      </div>
    </section>
  );
}
