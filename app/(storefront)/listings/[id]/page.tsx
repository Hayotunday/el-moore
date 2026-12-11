"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import Gallery from "@/components/listing/gallery";
import InspectionCard from "@/components/listing/inspection-card";
import MobileBookingBar from "@/components/listing/mobile-booking-bar";
import PropertyCard, { statusLabel } from "@/components/property-cards";
import SectionLabel from "@/components/ui/section-label";
import EmptyState from "@/components/ui/empty-state";
import RevealText from "@/components/motion/reveal-text";
import FadeUp from "@/components/motion/fade-up";
import DrawLine from "@/components/motion/draw-line";
import {
  getPrimaryImages,
  listPropertyImages,
  listPublicProperties,
} from "@/lib/api/properties";
import { useDarkUnderNav } from "@/components/nav-theme";
import { cn, formatCurrency } from "@/lib/utils";
import type { Property, PropertyImage } from "@/lib/api/types";

/** The brokerage's standard — applied to every listing before it's published. */
const VERIFICATION = [
  {
    title: "Registry search",
    body: "The title is checked against the relevant state land registry.",
  },
  {
    title: "Title document confirmed",
    body: "Certificate of Occupancy or Governor's Consent examined for authenticity.",
  },
  {
    title: "No competing claims",
    body: "We confirm no other party holds or disputes an interest in the land.",
  },
  {
    title: "Chain of ownership documented",
    body: "Every prior transfer is traced and recorded before the listing goes live.",
  },
];

/** "Lekki, Lagos" → "Lagos": the city is the last part of a location. */
const cityOf = (location: string) => location.split(",").pop()!.trim();
const city = (location: string) => cityOf(location).toLowerCase();

export default function PropertyPage() {
  const params = useParams();
  const id = params?.id as string;

  const [all, setAll] = useState<Property[]>([]);
  const [property, setProperty] = useState<Property | null>(null);
  const [images, setImages] = useState<PropertyImage[]>([]);
  const [similarImages, setSimilarImages] = useState<Map<string, string | null>>(new Map());
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    // GET /properties/{id} requires staff auth on the live backend, so the
    // detail page resolves the property from the same public list Listings
    // and Home use (which also attaches isFavorited for a signed-in customer).
    Promise.all([listPublicProperties(), listPropertyImages(id).catch(() => [])])
      .then(([list, imgs]) => {
        if (cancelled) return;
        const match = list.find((p) => p.id === id);
        if (!match) {
          setNotFound(true);
          return;
        }
        setAll(list);
        setProperty(match);
        setImages(imgs);
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Similar: other live estates, same city first.
  const similar = useMemo(() => {
    if (!property) return [];
    return all
      .filter((p) => p.id !== property.id && p.status !== "SOLD")
      .sort(
        (a, b) =>
          Number(city(b.location) === city(property.location)) -
          Number(city(a.location) === city(property.location)),
      )
      .slice(0, 3);
  }, [all, property]);

  useEffect(() => {
    if (!similar.length) return;
    let cancelled = false;
    getPrimaryImages(similar.map((p) => p.id)).then((m) => !cancelled && setSimilarImages(m));
    return () => {
      cancelled = true;
    };
  }, [similar]);

  if (loading) return <DetailSkeleton />;

  if (notFound || !property) {
    return (
      <div className="container py-24">
        <EmptyState
          label="Not found"
          title="This estate isn't on our register."
          body="It may have been sold and withdrawn, or the link may be incomplete."
          action={
            <Link href="/listings" className="pill pill-forest">
              Back to the showroom
            </Link>
          }
        />
      </div>
    );
  }

  const sameCity = similar.some((p) => city(p.location) === city(property.location));
  const listed = property.createdAt
    ? new Date(property.createdAt).toLocaleDateString("en-NG", { month: "long", year: "numeric" })
    : null;

  const facts = [
    { label: "Location", value: property.location },
    { label: "Entry value", value: formatCurrency(property.price), emphasis: true },
    { label: "Status", value: statusLabel(property.status) },
    { label: "Title", value: "Verified" },
    ...(listed ? [{ label: "Listed", value: listed }] : []),
  ];

  return (
    <div>
      {/* ── Dark top: title, price, gallery ── */}
      <DarkTop>
        <div className="container pt-8 pb-10 md:pt-12 md:pb-14">
          <Link
            href="/listings"
            className="ui-caps inline-flex items-center gap-2 text-text-2 transition-colors hover:text-ivory"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> The Showroom
          </Link>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="ui-caps flex flex-wrap items-center gap-3 text-text-2">
                <span
                  className={cn(
                    "rounded-full px-3 py-1",
                    property.status === "AVAILABLE" ? "bg-ivory text-forest-950" : "border border-hairline",
                  )}
                >
                  {statusLabel(property.status)}
                </span>
                {property.location}
              </p>
              <RevealText
                as="h1"
                trigger="mount"
                lines={[property.title]}
                // Listing titles are long and descriptive ("450 SQM 3 Bedroom
                // Fully Detached Bungalow with Attached BQ"): sentence case at a
                // reading size, shown in full, rather than display capitals.
                className="display mt-6 max-w-[30ch] text-[min(clamp(calc(1rem_+_14px),3.4vw,3.25rem),var(--cap,100vw))] leading-[1.08] normal-case"
              />
            </div>
            <FadeUp trigger="mount" delay={0.3} className="lg:col-span-4 lg:justify-self-end lg:text-right">
              <p className="ui-caps text-text-3">Entry value</p>
              <p className="numeral mt-2 text-[min(clamp(calc(1rem_+_16px),3.5vw,3rem),var(--cap,100vw))] text-gold">
                {formatCurrency(property.price)}
              </p>
              <p className="ui-caps mt-3 inline-flex items-center gap-2 text-text-2">
                <Check className="h-3.5 w-3.5 text-gold" strokeWidth={2} /> Title verified
              </p>
            </FadeUp>
          </div>
        </div>

        <div className="container pb-16 md:pb-20">
          <Gallery images={images} title={property.title} />
        </div>
      </DarkTop>

      {/* ── Paper body: overview + verification, sticky booking card ── */}
      <section className="container grid gap-16 py-20 md:py-28 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <SectionLabel className="mb-6">Overview</SectionLabel>
          <FadeUp>
            <p className="font-serif text-[min(clamp(calc(1rem_+_8px),2.4vw,2rem),var(--cap,100vw))] leading-[1.25] font-light">
              {property.title} sits in {property.location}, listed at{" "}
              <span className="text-emphasis">{formatCurrency(property.price)}</span>.
            </p>
            <p className="body-editorial mt-6 max-w-[60ch]">
              All titles offered by El-Moore Real Estate are verified and held
              within our secure document infrastructure prior to sale. Reach out
              to our concierge team for the full title and inspection report.
            </p>
          </FadeUp>

          <dl className="mt-12 grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] border-t border-hairline">
            {facts.map((f) => (
              <div key={f.label} className="border-b border-hairline py-5 pr-4">
                <dt className="ui-caps text-caption text-text-3">{f.label}</dt>
                <dd className={cn("mt-1.5 text-body", f.emphasis && "numeral text-[1.15rem] text-emphasis")}>
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* Verification standard — the brokerage's process, stated as such */}
          <div className="mt-24">
            <SectionLabel className="mb-6">Our Verification Standard</SectionLabel>
            <RevealText
              lines={["Checked before", <em key="l">it&apos;s listed</em>]}
              className="display text-[min(clamp(calc(1rem_+_16px),3.6vw,3.25rem),var(--cap,100vw))]"
            />
            <p className="body-editorial mt-5 max-w-[56ch]">
              Every estate in the showroom clears the same four checks. Ask for
              this property&apos;s title report during your inspection.
            </p>
            <DrawLine className="mt-10" />
            <ol>
              {VERIFICATION.map((v, i) => (
                <li key={v.title} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-hairline py-6">
                  <span className="label pt-0.5 text-caption text-emphasis">
                    ({String(i + 1).padStart(2, "0")})
                  </span>
                  <div>
                    <h3 className="text-body font-medium">{v.title}</h3>
                    <p className="mt-1.5 text-callout leading-relaxed text-text-2">{v.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Wealth projection */}
          <div className="mt-20 flex flex-col gap-6 bg-muted p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-serif text-[1.35rem] leading-tight font-light">
                Project this estate&apos;s <em>value</em>
              </p>
              <p className="mt-2 max-w-[44ch] text-callout leading-relaxed text-text-2">
                Model its compounded appreciation over 5–10 years with our ROI calculator.
              </p>
            </div>
            <Link href={`/calculator?price=${property.price}`} className="pill pill-forest shrink-0">
              Open calculator
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4 xl:col-start-9">
          <div id="inspect" className="motion-reduce:scroll-mt-[calc(var(--nav-h)+1rem)] lg:sticky lg:top-[calc(var(--nav-h)+1.5rem)]">
            <InspectionCard property={property} />
          </div>
        </div>
      </section>

      {/* ── Similar estates ── */}
      {similar.length > 0 && (
        <section className="container pb-28">
          <DrawLine className="mb-14" />
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div>
              <SectionLabel className="mb-5">
                {sameCity ? `More in ${cityOf(property.location)}` : "You may also consider"}
              </SectionLabel>
              <RevealText
                lines={["Similar", <em key="e">estates</em>]}
                className="display text-[min(clamp(calc(1rem_+_16px),3.6vw,3.25rem),var(--cap,100vw))]"
              />
            </div>
            <Link
              href="/listings"
              className="ui-caps shrink-0 text-text-2 underline-offset-4 hover:text-foreground hover:underline"
            >
              View all
            </Link>
          </div>
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((p, i) => (
              <li key={p.id}>
                <FadeUp delay={i * 0.08}>
                  <PropertyCard property={p} imageUrl={similarImages.get(p.id)} />
                </FadeUp>
              </li>
            ))}
          </ul>
        </section>
      )}
      <MobileBookingBar property={property} targetId="inspect" />
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading property">
      <DarkTop>
        <div className="container pt-8 pb-16 md:pt-12">
          <div className="h-3 w-28 animate-pulse bg-forest-900" />
          <div className="mt-12 h-4 w-48 animate-pulse bg-forest-900" />
          <div className="mt-6 h-14 w-3/4 max-w-2xl animate-pulse bg-forest-900" />
          <div className="mt-12 aspect-4/5 animate-pulse bg-forest-900 md:aspect-video md:max-h-[78vh]" />
        </div>
      </DarkTop>
      <div className="container grid gap-16 py-20 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-4 lg:col-span-7">
          <div className="h-6 w-full animate-pulse bg-muted" />
          <div className="h-6 w-2/3 animate-pulse bg-muted" />
        </div>
        <div className="h-96 animate-pulse bg-muted lg:col-span-5 xl:col-span-4 xl:col-start-9" />
      </div>
    </div>
  );
}

/** The dark title + gallery band; the navbar goes dark while it's under it. */
function DarkTop({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useDarkUnderNav(ref);
  return (
    <section ref={ref} className="theme-dark -mt-(--nav-h) pt-(--nav-h)">
      {children}
    </section>
  );
}
