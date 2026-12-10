"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import PropertyCard from "@/components/property-cards";
import PageHeader from "@/components/ui/page-header";
import EmptyState from "@/components/ui/empty-state";
import AnimatedCounter from "@/components/animated-counter";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { listProperties, getPrimaryImages } from "@/lib/api/properties";
import { cn } from "@/lib/utils";
import type { Property, PropertyStatus } from "@/lib/api/types";

type StatusFilter = PropertyStatus | "ALL";
type Sort = "recommended" | "newest" | "price-asc" | "price-desc";

const STATUSES: { label: string; value: StatusFilter }[] = [
  { label: "Available", value: "AVAILABLE" },
  { label: "Reserved", value: "RESERVED" },
  { label: "Sold", value: "SOLD" },
  { label: "All", value: "ALL" },
];

const BUDGETS: { label: string; value: number }[] = [
  { label: "Any budget", value: 0 },
  { label: "Under ₦50M", value: 50_000_000 },
  { label: "Under ₦100M", value: 100_000_000 },
  { label: "Under ₦200M", value: 200_000_000 },
  { label: "Under ₦500M", value: 500_000_000 },
  { label: "Under ₦1B", value: 1_000_000_000 },
];

const SORTS: { label: string; value: Sort }[] = [
  { label: "Recommended", value: "recommended" },
  { label: "Newest", value: "newest" },
  { label: "Price: low to high", value: "price-asc" },
  { label: "Price: high to low", value: "price-desc" },
];

const DEFAULT_STATUS: StatusFilter = "AVAILABLE";

export default function Listings() {
  return (
    <Suspense fallback={null}>
      <ListingsContent />
    </Suspense>
  );
}

function ListingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReducedMotion();

  const [properties, setProperties] = useState<Property[]>([]);
  const [images, setImages] = useState<Map<string, string | null>>(new Map());
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Filters start from the URL (the search dialog links here with them).
  const [status, setStatus] = useState<StatusFilter>(
    (searchParams.get("status") as StatusFilter | null) ?? DEFAULT_STATUS,
  );
  const [location, setLocation] = useState(searchParams.get("location") ?? "");
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get("maxPrice")) || 0);
  const [sort, setSort] = useState<Sort>((searchParams.get("sort") as Sort | null) ?? "recommended");

  useEffect(() => {
    let cancelled = false;
    listProperties()
      .then(async (p) => {
        if (cancelled) return;
        setProperties(p);
        setFailed(false);
        setLoading(false);
        const imgs = await getPrimaryImages(p.map((prop) => prop.id));
        if (!cancelled) setImages(imgs);
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = () => {
    setLoading(true);
    setFailed(false);
    setAttempt((a) => a + 1);
  };

  // Mirror filters into the URL so a filtered view can be shared or reloaded.
  const updateUrl = (next: { status?: StatusFilter; location?: string; maxPrice?: number; sort?: Sort }) => {
    const s = { status, location, maxPrice, sort, ...next };
    const params = new URLSearchParams();
    if (s.status !== DEFAULT_STATUS) params.set("status", s.status);
    if (s.location) params.set("location", s.location);
    if (s.maxPrice) params.set("maxPrice", String(s.maxPrice));
    if (s.sort !== "recommended") params.set("sort", s.sort);
    const qs = params.toString();
    router.replace(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
  };

  const locations = useMemo(
    () => Array.from(new Set(properties.map((p) => p.location))).sort(),
    [properties],
  );

  const filtered = useMemo(() => {
    const q = location.trim().toLowerCase();
    const list = properties.filter((p) => {
      if (status !== "ALL" && p.status !== status) return false;
      if (q && !p.location.toLowerCase().includes(q)) return false;
      if (maxPrice && Number(p.price) > maxPrice) return false;
      return true;
    });
    if (sort === "price-asc") list.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price-desc") list.sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "newest")
      list.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    return list;
  }, [properties, status, location, maxPrice, sort]);

  const hasFilters = status !== DEFAULT_STATUS || !!location || !!maxPrice;
  const clearFilters = () => {
    setStatus(DEFAULT_STATUS);
    setLocation("");
    setMaxPrice(0);
    updateUrl({ status: DEFAULT_STATUS, location: "", maxPrice: 0 });
  };

  // Budget presets, plus whatever arbitrary maxPrice arrived in the URL.
  const budgets = useMemo(() => {
    if (!maxPrice || BUDGETS.some((b) => b.value === maxPrice)) return BUDGETS;
    return [
      ...BUDGETS,
      { label: `Under ₦${(maxPrice / 1_000_000).toLocaleString("en-NG")}M`, value: maxPrice },
    ];
  }, [maxPrice]);

  // Cards stagger in on the first load only; after that, filtering is instant
  // apart from a short cross-fade and a layout settle.
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    if (loading || !properties.length) return;
    const t = setTimeout(() => setEntered(true), 1200);
    return () => clearTimeout(t);
  }, [loading, properties.length]);
  const firstLoad = !entered;

  // The filter bar picks up its glass + hairline once it sticks.
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting), {
      rootMargin: "-73px 0px 0px 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="pb-28">
      <div className="container pt-14 pb-12 md:pt-20 md:pb-16">
        <PageHeader
          label="The Showroom"
          title={["Verified estates,", <em key="r">ready to inspect</em>]}
          intro="Curated land and property across Lagos and Abuja. Every title is checked and documented before it is listed here."
          aside={
            <p className="flex items-baseline gap-3" aria-live="polite">
              <span className="numeral text-[min(clamp(calc(1rem_+_40px),6vw,5.5rem),var(--cap,100vw))]">
                {loading ? "—" : <AnimatedCounter value={filtered.length} duration={0.6} />}
              </span>
              <span className="label text-text-3">
                {filtered.length === 1 ? "estate" : "estates"}
              </span>
            </p>
          }
        />
      </div>

      <div ref={sentinel} aria-hidden />

      {/* Filter bar — sticks under the navbar on desktop */}
      <div
        className={cn(
          "z-30 transition-[background-color,box-shadow] duration-300 lg:sticky lg:top-(--nav-h)",
          stuck && "glass-paper shadow-[0_1px_0_var(--hairline)]",
        )}
      >
        <div
          role="search"
          aria-label="Filter listings"
          className="container flex flex-col gap-5 border-y border-hairline py-4 lg:flex-row lg:items-end lg:gap-8 lg:border-y-0 lg:py-5"
        >
          {/* Status — segmented, with a sliding indicator */}
          <div
            role="radiogroup"
            aria-label="Status"
            className="flex shrink-0 flex-wrap gap-1"
          >
            {STATUSES.map((s) => {
              const active = status === s.value;
              return (
                <button
                  key={s.value}
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setStatus(s.value);
                    updateUrl({ status: s.value });
                  }}
                  className={cn(
                    "chip",
                    active ? "text-paper" : "text-text-2 hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="status-pill"
                      className="absolute inset-0 rounded-full bg-forest-900"
                      transition={{ type: "spring", bounce: 0, duration: reduce ? 0 : 0.45 }}
                    />
                  )}
                  <span className="relative">{s.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            <label className="col-span-2 flex flex-col sm:col-span-1">
              <span className="ui-caps text-caption text-text-3">Location</span>
              <span className="relative">
                <input
                  type="text"
                  list="listing-locations"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  onBlur={() => updateUrl({ location })}
                  onKeyDown={(e) => e.key === "Enter" && updateUrl({ location })}
                  placeholder="Any location"
                  className="field pr-7"
                />
                {location && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocation("");
                      updateUrl({ location: "" });
                    }}
                    aria-label="Clear location"
                    className="absolute top-1/2 right-0 -translate-y-1/2 p-1 text-text-3 hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </span>
              <datalist id="listing-locations">
                {locations.map((l) => (
                  <option key={l} value={l} />
                ))}
              </datalist>
            </label>

            <label className="flex flex-col">
              <span className="ui-caps text-caption text-text-3">Budget</span>
              <span className="relative">
                <select
                  value={maxPrice}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setMaxPrice(v);
                    updateUrl({ maxPrice: v });
                  }}
                  className="field"
                >
                  {budgets.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-3.5 w-3.5 -translate-y-1/2 text-text-3" />
              </span>
            </label>

            <label className="flex flex-col">
              <span className="ui-caps text-caption text-text-3">Sort</span>
              <span className="relative">
                <select
                  value={sort}
                  onChange={(e) => {
                    const v = e.target.value as Sort;
                    setSort(v);
                    updateUrl({ sort: v });
                  }}
                  className="field"
                >
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-0 h-3.5 w-3.5 -translate-y-1/2 text-text-3" />
              </span>
            </label>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="ui-caps inline-flex min-h-11 shrink-0 items-center self-start text-text-2 underline-offset-4 hover:text-foreground hover:underline lg:self-end"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="container pt-10 md:pt-14">
        {loading ? (
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading listings">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i}>
                <div className="aspect-4/5 animate-pulse bg-muted" />
                <div className="mt-4 h-3 w-1/3 animate-pulse bg-muted" />
                <div className="mt-3 h-5 w-3/4 animate-pulse bg-muted" />
              </li>
            ))}
          </ul>
        ) : failed ? (
          <EmptyState
            label="Connection"
            title="We couldn't load the showroom."
            body="This is usually a brief problem on our side. Please try again in a moment."
            action={
              <button onClick={retry} className="pill pill-forest">
                <span>Try again</span>
              </button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            label="No matches"
            title="Nothing fits those filters — yet."
            body={
              properties.length
                ? "Try a wider budget or another location. New estates are verified and added regularly."
                : "New opportunities are being curated. Check back shortly."
            }
            action={
              hasFilters ? (
                <button onClick={clearFilters} className="pill pill-forest">
                  <span>Clear filters</span>
                </button>
              ) : undefined
            }
          />
        ) : (
          <motion.ul layout className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {filtered.map((property, i) => (
                <motion.li
                  key={property.id}
                  layout={!reduce}
                  initial={
                    firstLoad && !reduce
                      ? { opacity: 0, y: 28 }
                      : { opacity: 0 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{
                    opacity: { duration: firstLoad ? 0.8 : 0.25, delay: firstLoad ? Math.min(i, 5) * 0.07 : 0 },
                    y: { duration: 0.8, ease: EASE_EDITORIAL, delay: Math.min(i, 5) * 0.07 },
                    layout: { type: "spring", bounce: 0, duration: 0.5 },
                  }}
                >
                  <PropertyCard
                    property={property}
                    imageUrl={images.get(property.id)}
                    priority={i < 3}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
    </div>
  );
}
