"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import PageHeader from "@/components/ui/page-header";
import SectionLabel from "@/components/ui/section-label";
import AnimatedCounter from "@/components/animated-counter";
import FadeUp from "@/components/motion/fade-up";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn, formatCurrency } from "@/lib/utils";

const HOLD_OPTIONS = [1, 3, 5, 7, 10];
const ANNUAL_RATE = 0.15;
const RENTAL_YIELD = 0.085;
const DEFAULT_PRICE = 75_000_000;
const MAX_PRICE = 100_000_000_000;

/** ₦1.2B / ₦450M / ₦75M — for chart ticks and tight labels. */
const compactNGN = (n: number) =>
  n >= 1e9
    ? `₦${(n / 1e9).toFixed(n >= 1e10 ? 0 : 1).replace(/\.0$/, "")}B`
    : n >= 1e6
      ? `₦${Math.round(n / 1e6)}M`
      : formatCurrency(n);

export default function Calculator() {
  return (
    <Suspense fallback={null}>
      <CalculatorContent />
    </Suspense>
  );
}

function CalculatorContent() {
  const searchParams = useSearchParams();
  const fromListing = Number(searchParams.get("price")) || 0;
  const [price, setPrice] = useState(fromListing || DEFAULT_PRICE);
  const [holdYears, setHoldYears] = useState(5);

  const result = useMemo(() => {
    const futureValue = price * Math.pow(1 + ANNUAL_RATE, holdYears);
    const profit = futureValue - price;
    const roiPercent = price ? (profit / price) * 100 : 0;
    const years = Array.from({ length: holdYears + 1 }, (_, i) => ({
      year: i,
      value: Math.round(price * Math.pow(1 + ANNUAL_RATE, i)),
    }));
    return { futureValue, profit, roiPercent, years };
  }, [price, holdYears]);

  return (
    <div className="pb-28">
      <div className="container pt-14 pb-12 md:pt-20 md:pb-16">
        <PageHeader
          label="ROI Forecasting"
          title={["Watch time", <em key="w">build value</em>]}
          intro="Project the compounded appreciation of a property over the years you plan to hold it. The model assumes a 15% annual appreciation rate, based on regional historical data."
        />
      </div>

      <div className="container grid gap-10 lg:grid-cols-12 lg:gap-8">
        {/* ── Inputs ── */}
        <FadeUp trigger="mount" delay={0.2} className="lg:col-span-5">
          <section aria-label="Your investment" className="flex flex-col gap-10">
            <label className="flex flex-col gap-2">
              <span className="ui-caps text-text-3">Purchase price</span>
              <span className="flex items-baseline gap-2 border-b border-input pb-3 focus-within:border-foreground">
                <span className="numeral text-[min(calc(1rem_+_16px),8vw)] text-text-3">₦</span>
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  value={price ? price.toLocaleString("en-NG") : ""}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/[^0-9]/g, "");
                    setPrice(Math.min(Number(digits || 0), MAX_PRICE));
                  }}
                  placeholder="0"
                  aria-describedby="price-hint"
                  className="numeral w-full min-w-0 bg-transparent text-[min(clamp(calc(1rem_+_16px),3.4vw,2.75rem),var(--cap,100vw))] outline-none placeholder:text-text-3"
                />
              </span>
              <span id="price-hint" className="text-footnote text-text-3">
                {fromListing && price === fromListing
                  ? "Prefilled from the listing you were viewing."
                  : "Enter any amount in naira."}
              </span>
            </label>

            <fieldset>
              <legend className="ui-caps mb-4 text-text-3">Hold for</legend>
              <div role="radiogroup" className="flex flex-wrap gap-1 rounded-[1.75rem] bg-muted p-1">
                {HOLD_OPTIONS.map((y) => {
                  const active = holdYears === y;
                  return (
                    <button
                      key={y}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      aria-label={`${y} ${y === 1 ? "year" : "years"}`}
                      onClick={() => setHoldYears(y)}
                      className={cn(
                        "chip flex-1 px-2",
                        active ? "text-paper" : "text-text-2 hover:text-foreground",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="hold-pill"
                          className="absolute inset-0 rounded-full bg-forest-900"
                          transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                        />
                      )}
                      <span className="relative">
                        {y}
                        <span className="ml-0.5 opacity-70">{y === 1 ? "yr" : "yrs"}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <dl className="border-t border-hairline">
              {[
                ["Annual appreciation", "15%, fixed"],
                ["Compounding", "Yearly"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-hairline py-4 text-body">
                  <dt className="text-text-2">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>

            <blockquote className="border-l border-gold pl-5 font-serif text-[1.2rem] leading-snug font-light italic">
              Real estate is the asset class where time itself manufactures wealth.
            </blockquote>
          </section>
        </FadeUp>

        {/* ── Projection ── */}
        <FadeUp trigger="mount" delay={0.35} className="lg:col-span-7">
          <section aria-label="Projection" aria-live="polite" className="theme-dark bg-forest-900 p-7 md:p-10">
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <p className="ui-caps text-text-3">Estimated return</p>
                <p className="numeral mt-2 text-[min(clamp(calc(1rem_+_36px),6vw,5rem),var(--cap,100vw))] leading-none text-gold">
                  <AnimatedCounter value={result.roiPercent} decimals={1} suffix="%" duration={0.7} />
                </p>
                <p className="mt-3 text-callout text-text-2">
                  over {holdYears} {holdYears === 1 ? "year" : "years"}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="ui-caps text-text-3">Projected profit</p>
                <p className="numeral mt-2 text-[min(clamp(calc(1rem_+_9.6px),2.6vw,2.1rem),var(--cap,100vw))]">
                  <AnimatedCounter value={Math.round(result.profit)} prefix="₦" duration={0.7} />
                </p>
                <p className="mt-3 text-callout text-text-2">
                  Valued at {formatCurrency(Math.round(result.futureValue))}
                </p>
              </div>
            </div>

            <GrowthChart years={result.years} />

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
              <p className="max-w-[34ch] text-footnote leading-relaxed text-text-3">
                Illustrative projection, not financial advice. Past
                appreciation doesn&apos;t guarantee future returns.
              </p>
              <Link href="/listings" className="pill pill-gold">
                Browse properties
              </Link>
            </div>
          </section>
        </FadeUp>
      </div>

      {/* ── Beyond appreciation ── */}
      <section className="container mt-28">
        <SectionLabel className="mb-10">Beyond appreciation</SectionLabel>
        <ul className="grid border-t border-hairline sm:grid-cols-3">
          {[
            {
              label: "Rental potential",
              value: `${(RENTAL_YIELD * 100).toFixed(1)}% p.a.`,
              body: `About ${compactNGN(price * RENTAL_YIELD)} a year in additional yield from short-let tenancy, at a typical rate.`,
            },
            {
              label: "Tax efficiency",
              value: "Structured",
              body: "Corporate ownership structures can reduce tax on gains. Our team can walk you through the options.",
            },
            {
              label: "Risk profile",
              value: "Title-backed",
              body: "Every El-Moore asset carries a verified land title, which removes the most common risk in Nigerian property.",
            },
          ].map((item, i) => (
            <li
              key={item.label}
              className={cn(
                "border-b border-hairline py-8 sm:border-b-0 sm:px-8 sm:first:pl-0",
                i > 0 && "sm:border-l",
              )}
            >
              <FadeUp delay={i * 0.08}>
                <p className="ui-caps text-text-3">{item.label}</p>
                <p className="numeral mt-3 text-[min(calc(1rem_+_14.4px),8vw)] text-emphasis">{item.value}</p>
                <p className="mt-3 text-callout leading-relaxed text-text-2">{item.body}</p>
              </FadeUp>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

/**
 * Value by year as columns: one series, so no legend; the final year is
 * labelled on its cap, every column has a hover/focus value, and a table
 * carries the same numbers for screen readers.
 */
function GrowthChart({ years }: { years: { year: number; value: number }[] }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...years.map((y) => y.value), 1);
  const last = years.length - 1;
  const shown = active ?? last;

  return (
    <figure className="mt-10">
      <figcaption className="ui-caps mb-6 flex flex-wrap justify-between gap-x-4 gap-y-1 text-caption text-text-3">
        <span>Property value by year</span>
        <span className="text-text-2">
          {shown === 0 ? "Today" : `Year ${shown}`} – {formatCurrency(years[shown]?.value ?? 0)}
        </span>
      </figcaption>

      <div
        className="relative h-52 border-b border-hairline"
        onPointerLeave={() => setActive(null)}
        aria-hidden
      >
        <div className="absolute inset-x-0 top-6 bottom-0 flex items-end gap-0.5">
          {years.map((y, i) => (
            <div
              key={y.year}
              className="group relative flex h-full flex-1 items-end justify-center"
              onPointerEnter={() => setActive(i)}
            >
              <motion.div
                className={cn(
                  "w-full max-w-6 rounded-t-[4px] transition-colors duration-200",
                  i === shown ? "bg-gold" : "bg-gold/45",
                )}
                initial={false}
                animate={{ height: `${(y.value / max) * 100}%` }}
                transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_EDITORIAL, delay: i * 0.025 }}
              />
              {i === last && (
                <span className="numeral absolute -top-1 right-1/2 translate-x-1/2 -translate-y-full text-footnote whitespace-nowrap text-ivory">
                  {compactNGN(y.value)}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex gap-0.5" aria-hidden>
        {years.map((y) => (
          <span key={y.year} className="ui-caps flex-1 text-center text-caption text-text-3">
            {y.year === 0 ? "Now" : years.length > 8 && y.year % 2 ? "" : `Y${y.year}`}
          </span>
        ))}
      </div>

      <div className="sr-only">
        <table>
          <caption>Projected property value by year</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => (
              <tr key={y.year}>
                <td>{y.year === 0 ? "Today" : y.year}</td>
                <td>{formatCurrency(y.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
