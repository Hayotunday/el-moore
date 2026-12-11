"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
} from "framer-motion";
import { PageTopDrift } from "@/components/motion/scroll-effects";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { ArrowDown } from "lucide-react";
import RevealText from "@/components/motion/reveal-text";
import FadeUp from "@/components/motion/fade-up";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { splashRemaining } from "@/components/splash-screen";
import { cn } from "@/lib/utils";
import Photo from "@/components/ui/photo";
import { photos, type BrandPhoto } from "@/lib/photos";

// Alternates a property spotlight with the brokerage speaking about itself.
// Photography reuses the brand asset library — the hero is brand messaging,
// the Showroom section below is the live-inventory one.
const slides: {
  photo: BrandPhoto;
  badge?: string;
  label: string;
  tagline: ReactNode;
  lede: string;
  ctaText: string;
  ctaHref: string;
}[] = [
  {
    photo: photos.residenceMarble,
    badge: "Ikoyi, Lagos — ₦250,000,000",
    label: "Featured Estate",
    tagline: (
      <>
        A villa built
        <br />
        for generations
      </>
    ),
    lede: "Four bedrooms, private gardens, and a verified title — inside our Ikoyi showroom's most requested address.",
    ctaText: "View This Estate",
    ctaHref: "#showroom",
  },
  {
    photo: photos.residenceDriveway,
    label: "Who We Are",
    tagline: (
      <>
        Verify before
        <br />
        you trust
      </>
    ),
    lede: "Every title we offer is checked, documented, and held in a digital vault before it ever reaches a listing.",
    ctaText: "Read Our Story",
    ctaHref: "#who-we-are",
  },
  {
    photo: photos.residenceMarble,
    badge: "Gwarinpa, Abuja — ₦85,000,000",
    label: "New Listing",
    tagline: (
      <>
        Land that holds
        <br />
        its value
      </>
    ),
    lede: "A fully documented plot in one of Abuja's fastest-appreciating districts — ready for immediate development.",
    ctaText: "Explore the Plot",
    ctaHref: "#showroom",
  },
  {
    photo: photos.residenceDriveway,
    label: "Real Estate & Land Investment",
    tagline: (
      <>
        Build your wealth
        <br />
        with El-Moore
      </>
    ),
    lede: "Verified titles, curated locations, and a portfolio built on transparency and long-term appreciation — not hype.",
    ctaText: "Explore the Showroom",
    ctaHref: "#showroom",
  },
];

const SLIDE_MS = 7000;

export default function Hero() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [introDelay, setIntroDelay] = useState<number | null>(null);
  const progress = useMotionValue(0);

  // Start the intro exactly as the splash lifts (0 on client navigation).
  useEffect(() => {
    const id = requestAnimationFrame(() => setIntroDelay(splashRemaining()));
    return () => cancelAnimationFrame(id);
  }, []);

  // Autoplay clock — frame-driven so the progress hairline and the slide
  // change share one source of truth, and pausing freezes both.
  useEffect(() => {
    const onVisibility = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);
  // Off screen, the clock stops: no per-frame work while reading further down.
  const onScreen = useInView(sectionRef, { amount: 0.15 });
  useAnimationFrame((_, delta) => {
    if (reduce || paused || !onScreen || introDelay === null) return;
    const next = progress.get() + delta / SLIDE_MS;
    if (next >= 1) {
      progress.set(0);
      setSlide((s) => (s + 1) % slides.length);
    } else progress.set(next);
  });
  const goTo = (i: number) => {
    progress.set(0);
    setSlide(i);
  };


  const ready = introDelay !== null;
  const d = introDelay ?? 0;
  const current = slides[slide];

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-roledescription="carousel"
      aria-label="El-Moore highlights"
      className="relative flex min-h-svh p-2 sm:p-3"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <motion.div
        className="relative flex min-h-[max(40rem,calc(100svh-1rem))] flex-1 flex-col overflow-hidden rounded-[1.25rem] bg-forest-900 sm:min-h-[max(40rem,calc(100svh-1.5rem))]"
        initial={{ transform: "scale(0.94)", opacity: 0.6 }}
        animate={ready ? { transform: "scale(1)", opacity: 1 } : undefined}
        // Reduced motion: settle near-instantly rather than zoom in.
        transition={
          reduce
            ? { duration: 0.01 }
            : { duration: 1.4, ease: EASE_EDITORIAL, delay: d }
        }
      >
        {/* Photography — cross-fading stack */}
        {/* Scroll-away: the photo drifts slower than the page (compositor-driven). */}
        <PageTopDrift to="18%" className="absolute inset-0">
          {slides.map((s, i) => (
            <motion.div
              key={s.label}
              aria-hidden
              className="absolute inset-0"
              initial={false}
              // The current slide eases out of a slight zoom while it shows.
              // A slide that has faded out resets its zoom in one step and is
              // hidden, so off-screen slides cost the GPU nothing. Whole
              // transform strings let the compositor run the zoom.
              animate={
                i === slide
                  ? { opacity: 1, transform: "scale(1)", visibility: "visible" }
                  : {
                      opacity: 0,
                      transform: `scale(${reduce ? 1 : 1.06})`,
                      transitionEnd: { visibility: "hidden" },
                    }
              }
              transition={
                i === slide
                  ? {
                      opacity: { duration: 1.6, ease: "easeInOut" },
                      transform: { duration: SLIDE_MS / 1000 + 1.6, ease: "linear" },
                    }
                  : {
                      opacity: { duration: 1.6, ease: "easeInOut" },
                      transform: { duration: 0, delay: 1.6 },
                    }
              }
            >
              {/* Phones and upright tablets: the card is tall and the renders are wide, so a cover
                  crop showed a thin slice of the house. There, the whole photo
                  sits centred between the navbar and the copy, over a soft
                  wash of itself (its 8px blur placeholder, scaled up: no
                  filter cost) so the card never shows empty bars. On wide
                  landscape screens the photo fills the card as before. */}
              <div
                className="absolute inset-0 scale-110 bg-cover bg-center opacity-70 md:landscape:hidden"
                style={{ backgroundImage: `url(${s.photo.src.blurDataURL})` }}
              />
              <div className="absolute inset-x-0 top-(--nav-h) bottom-[25rem] md:landscape:inset-0">
                <Photo
                  src={s.photo.src}
                  alt=""
                  fill
                  sizes="100vw"
                  quality={82}
                  priority={i === 0}
                  className="object-contain object-center md:landscape:object-cover"
                />
              </div>
            </motion.div>
          ))}
        </PageTopDrift>
        {/* Legibility scrims — tuned for the brightest photo (white walls,
            blue sky), so every slide passes without per-image tweaks.
            1. Top edge: keeps the navbar readable.
            2. Floor: the wordmark and, on phones, the whole copy block.
            3. Soft pools of shade where the copy (bottom-right) and the slide
               selectors (left) sit on wider screens: no visible box, no seam. */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(12,26,22,0.55)_0%,rgba(12,26,22,0)_20%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(12,26,22,0.92)_0%,rgba(12,26,22,0.75)_30%,rgba(12,26,22,0.3)_58%,rgba(12,26,22,0)_75%)] md:bg-[linear-gradient(0deg,rgba(12,26,22,0.85)_0%,rgba(12,26,22,0.4)_30%,rgba(12,26,22,0)_55%)]" />
        <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_62%_85%_at_100%_72%,rgba(12,26,22,0.82)_0%,rgba(12,26,22,0.62)_40%,rgba(12,26,22,0.22)_70%,rgba(12,26,22,0)_100%),radial-gradient(ellipse_28%_40%_at_0%_68%,rgba(12,26,22,0.5)_0%,rgba(12,26,22,0)_100%)] md:block" />

        <div className="relative z-10 flex flex-1 flex-col justify-end px-5 pb-6 pt-[calc(var(--nav-h)+1rem)] sm:px-8 md:pb-8 lg:px-10">
          {/* Right column — the current slide's statement */}
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mb-2">
            {/* Slide selectors with an autoplay hairline */}
            <div className="hidden flex-col md:flex" role="tablist" aria-label="Choose highlight">
              {slides.map((s, i) => (
                <button
                  key={s.label}
                  role="tab"
                  aria-selected={i === slide}
                  aria-label={`${i + 1}: ${s.label}`}
                  onClick={() => goTo(i)}
                  className={cn(
                    "label group flex min-h-11 items-center gap-3 text-left text-caption transition-opacity",
                    i === slide ? "opacity-100" : "opacity-55 hover:opacity-90",
                  )}
                >
                  ({String(i + 1).padStart(2, "0")})
                  <span className="relative h-px w-12 overflow-hidden bg-ivory/25">
                    {i === slide && (
                      <motion.span
                        className="absolute inset-0 origin-left bg-ivory"
                        style={{ scaleX: reduce ? 1 : progress }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>

            <FadeUp
              trigger="mount"
              play={ready}
              delay={d + 0.7}
              className="ml-auto w-full max-w-sm"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide}
                  initial={{ opacity: 0, transform: `translateY(${reduce ? 0 : 10}px)` }}
                  animate={{ opacity: 1, transform: "translateY(0px)" }}
                  exit={{ opacity: 0, transform: `translateY(${reduce ? 0 : -8}px)` }}
                  transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                  aria-live="polite"
                  className="[text-shadow:0_1px_18px_rgba(12,26,22,0.45)]"
                >
                  {current.badge && (
                    <p className="ui-caps mb-4 font-semibold text-gold">{current.badge}</p>
                  )}
                  <p className="font-serif text-[min(calc(1rem_+_5.6px),8vw)] leading-[1.1] font-light uppercase italic tracking-[-0.01em] text-ivory">
                    {current.tagline}
                  </p>
                  <p className="mt-4 text-body leading-relaxed text-ivory/90">
                    {current.lede}
                  </p>
                  <div className="mt-6 flex items-center gap-5">
                    <Link href={current.ctaHref} className="pill pill-gold">
                      {current.ctaText}
                    </Link>
                    <a
                      href="#who-we-are"
                      className="ui-caps hidden items-center gap-2 text-ivory/75 transition-colors hover:text-ivory sm:inline-flex"
                    >
                      Scroll <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </FadeUp>
          </div>

          {/* Wordmark */}
          {/* The wordmark lifts away as the page scrolls. */}
          <PageTopDrift to="-35%">
            <RevealText
              as="h1"
              trigger="mount"
              play={ready}
              delay={d + 0.35}
              lines={["El-Moore"]}
              className="display-xl -mb-[0.06em] [--cap:15.5vw] text-[min(clamp(calc(1rem_+_38.4px),15.5vw,15rem),var(--cap,100vw))] text-ivory"
            />
          </PageTopDrift>

          {/* Mobile slide dots */}
          <div className="mt-4 flex gap-2 md:hidden">
            {slides.map((s, i) => (
              <button
                key={s.label}
                onClick={() => goTo(i)}
                aria-label={`Show ${s.label}`}
                aria-current={i === slide}
                className="flex h-6 items-center"
              >
                <span
                  className={cn(
                    "block h-px transition-all duration-500",
                    i === slide ? "w-8 bg-ivory" : "w-4 bg-ivory/35",
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
