"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationControls,
  useMotionValue,
  type PanInfo,
} from "framer-motion";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import SectionLabel from "@/components/ui/section-label";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { useAuth } from "@/contexts/auth-context";
import { useAuthDrawer } from "@/contexts/auth-drawer-context";
import { addFavorite, removeFavorite } from "@/lib/api/customer-portal";
import { cn, formatCurrency } from "@/lib/utils";
import type { Property } from "@/lib/api/types";
import Photo from "@/components/ui/photo";

interface ShowroomProps {
  properties: Property[];
  images: Map<string, string | null>;
  loading: boolean;
}

/** Slot geometry, as transforms relative to the centre frame's own width. */
const SLOTS = {
  "-1": { x: "-112%", scale: 0.52, opacity: 1 },
  "0": { x: "0%", scale: 1, opacity: 1 },
  "1": { x: "106%", scale: 0.7, opacity: 1 },
  farLeft: { x: "-190%", scale: 0.4, opacity: 0 },
  farRight: { x: "180%", scale: 0.4, opacity: 0 },
} as const;

const slotFor = (off: number) =>
  off === 0 ? SLOTS["0"] : off === -1 ? SLOTS["-1"] : off === 1 ? SLOTS["1"] : off < 0 ? SLOTS.farLeft : SLOTS.farRight;

/** Signed distance from the active slide, wrapping around the loop. */
const offsetOf = (i: number, index: number, n: number) => {
  let off = (((i - index) % n) + n) % n;
  if (off > n / 2) off -= n;
  return off;
};

/** Apple's momentum projection — where a flick would come to rest (px).
 *  0.99 is the snappier paging rate; 0.998 (scroll feel) over-throws
 *  large slides. */
const project = (velocity: number, decelerationRate = 0.99) =>
  ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);

const SPRING = { type: "spring", bounce: 0, duration: 0.7 } as const;

export default function Showroom({ properties, images, loading }: ShowroomProps) {
  const n = properties.length;
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const trackX = useMotionValue(0);
  const frameRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const current = properties[index];

  const go = (next: number, velocity = 0) => {
    if (!n) return;
    setIndex(((next % n) + n) % n);
    // Hand the release velocity to the track's settle so there's no seam
    // between dragging and animating.
    animate(trackX, 0, reduce ? { duration: 0 } : { ...SPRING, velocity });
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const slotPx = (frameRef.current?.offsetWidth ?? 400) * 1.06;
    const landing = info.offset.x + project(info.velocity.x);
    let steps = Math.round(-landing / slotPx);
    const flicked = Math.abs(info.velocity.x) > 400;
    if (steps === 0 && (flicked || Math.abs(info.offset.x) > slotPx * 0.2)) {
      steps = info.offset.x < 0 ? 1 : -1;
    }
    // One gesture moves at most two slides, never past the loop.
    const cap = Math.min(2, n - 1);
    steps = Math.max(-cap, Math.min(cap, steps));
    if (steps === 0) {
      animate(trackX, 0, { ...SPRING, velocity: info.velocity.x });
      return;
    }
    go(index + steps, info.velocity.x);
  };

  return (
    <section id="showroom" className="scroll-mt-(--nav-h) py-24 md:py-32" aria-label="Featured showroom">
      <div className="container mb-10 flex items-start justify-between gap-6 md:mb-4">
        <div>
          <SectionLabel>Our Showroom</SectionLabel>
          <Link
            href="/listings"
            className="ui-caps mt-3 inline-block text-text-2 underline-offset-4 transition-colors hover:text-ivory hover:underline"
          >
            View all portfolio
          </Link>
        </div>
        {n > 1 && (
          <div role="tablist" aria-label="Choose property" className="-mr-3 flex flex-wrap justify-end">
            {properties.map((p, i) => (
              <button
                key={p.id}
                role="tab"
                aria-selected={i === index}
                aria-label={`${i + 1}: ${p.title}`}
                onClick={() => go(i)}
                className={cn(
                  "label inline-flex min-h-11 min-w-11 items-center justify-center text-footnote transition-opacity",
                  i === index ? "opacity-100" : "opacity-45 hover:opacity-80",
                )}
              >
                ({i + 1})
              </button>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="container">
          <div className="mx-auto aspect-5/6 w-[68%] animate-pulse bg-forest-900 md:aspect-square md:w-[min(34%,56vh)]" />
        </div>
      ) : !n ? (
        <div className="container">
          <p className="body-editorial mx-auto max-w-md border-y border-hairline py-16 text-center">
            New opportunities are being curated — check back shortly.
          </p>
        </div>
      ) : (
        <>
          <div
            className="relative overflow-hidden outline-none"
            tabIndex={0}
            aria-roledescription="carousel"
            aria-label="Properties — use the arrow keys to browse"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(index + 1);
              if (e.key === "ArrowLeft") go(index - 1);
            }}
          >
            {/* Title, on the dark canvas above the photographs. Listing photos
                are uploaded (often bright renders) and titles run long, so the
                title never sits on the image: legible for every listing. Up to
                three lines on phones and two on wider screens, with that height
                reserved so the stage below doesn't jump between short and long
                titles; the title rests on the bottom of it, a fixed distance
                above the photo. */}
            <div className="pointer-events-none grid px-4 pb-8 text-center text-[min(clamp(calc(1rem_+_10px),2.6vw,2.5rem),var(--cap,100vw))] md:pb-10">
              <div aria-hidden className="invisible min-h-[3.3em] [grid-area:1/1] md:min-h-[2.2em]" />
              <AnimatePresence initial={false}>
                <motion.h3
                  key={current.id}
                  aria-live="polite"
                  title={current.title}
                  className="headline mx-auto line-clamp-3 max-w-[28ch] self-end md:line-clamp-2 text-[length:inherit] leading-[1.1] text-ivory normal-case [grid-area:1/1]"
                  initial={{ transform: `translateY(${reduce ? 0 : 60}%)`, opacity: 0 }}
                  animate={{ transform: "translateY(0%)", opacity: 1, transition: { duration: 0.8, ease: EASE_EDITORIAL, delay: 0.1 } }}
                  exit={{ transform: `translateY(${reduce ? 0 : -40}%)`, opacity: 0, transition: { duration: 0.35, ease: "easeIn" } }}
                >
                  {current.title}
                </motion.h3>
              </AnimatePresence>
            </div>

            {/* Draggable track — follows the pointer 1:1 */}
            <motion.div
              drag={n > 1 ? "x" : false}
              dragMomentum={false}
              onDragEnd={onDragEnd}
              style={{ x: trackX, touchAction: "pan-y" }}
              className={cn("relative flex justify-center", n > 1 && "cursor-grab active:cursor-grabbing")}
            >
              {/* Invisible centre frame — sets the stage height and slot unit */}
              <div ref={frameRef} className="invisible aspect-5/6 w-[68%] md:aspect-square md:w-[min(34%,56vh)]" aria-hidden />
              {properties.map((p, i) => (
                <Slide
                  key={p.id}
                  property={p}
                  image={images.get(p.id) ?? null}
                  offset={offsetOf(i, index, n)}
                  reduce={!!reduce}
                  onSelect={() =>
                    offsetOf(i, index, n) === 0 ? router.push(`/listings/${p.id}`) : go(i)
                  }
                />
              ))}
            </motion.div>
          </div>

          <ShowroomDetails
            key={`${current.id}:${current.isFavorited ?? false}`}
            property={current}
            position={index + 1}
            total={n}
          />
        </>
      )}
    </section>
  );
}

function Slide({
  property,
  image,
  offset,
  reduce,
  onSelect,
}: {
  property: Property;
  image: string | null;
  offset: number;
  reduce: boolean;
  onSelect: () => void;
}) {
  const controls = useAnimationControls();
  const prev = useRef<number | null>(null);

  useEffect(() => {
    const target = slotFor(offset);
    const last = prev.current;
    prev.current = offset;
    if (last === null || reduce) {
      controls.set(target);
      return;
    }
    // Wrapping around the loop would drag a frame across the centre —
    // teleport it to its new slot instead and fade it in there.
    if (Math.abs(offset - last) > 1) {
      controls.set({ ...target, opacity: 0 });
      controls.start({ opacity: target.opacity, transition: { duration: 0.6 } });
      return;
    }
    controls.start({ ...target, transition: SPRING });
  }, [offset, reduce, controls]);

  const active = offset === 0;

  return (
    <motion.div
      animate={controls}
      onTap={onSelect}
      style={{ transformOrigin: "50% 100%", zIndex: active ? 2 : 1 }}
      aria-hidden={!active}
      className="absolute bottom-0 aspect-5/6 w-[68%] overflow-hidden bg-forest-900 select-none md:aspect-square md:w-[min(34%,56vh)]"
    >
      {image ? (
        <Photo
          src={image}
          alt={active ? property.title : ""}
          draggable={false}
          fill
          sizes="(min-width: 768px) 34vw, 68vw"
          className="pointer-events-none object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <span className="label text-text-3">(El-Moore)</span>
        </div>
      )}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-forest-950"
        animate={{ opacity: active ? 0.12 : 0.45 }}
        transition={{ duration: 0.6 }}
      />
    </motion.div>
  );
}

function ShowroomDetails({
  property,
  position,
  total,
}: {
  property: Property;
  position: number;
  total: number;
}) {
  const { user } = useAuth();
  const { open: openAuthDrawer } = useAuthDrawer();
  // Seeded from isFavorited (attached per-item for a signed-in customer),
  // kept local so the heart flips instantly on tap. The parent keys this
  // component by property + favourite state, so the seed stays in sync.
  const [fav, setFav] = useState(property.isFavorited ?? false);

  const toggleFavorite = async () => {
    if (!user) {
      openAuthDrawer("signin");
      return;
    }
    const next = !fav;
    setFav(next);
    try {
      if (next) await addFavorite(property.id);
      else await removeFavorite(property.id);
    } catch (err) {
      setFav(!next);
      toast.error(err instanceof Error ? err.message : "Could not update favorites.");
    }
  };

  const status =
    property.status === "AVAILABLE" ? "Available" : property.status === "RESERVED" ? "Reserved" : "Sold";

  return (
    <div className="container mt-10 grid items-end gap-6 md:grid-cols-[1fr_auto_1fr]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={property.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <p className="ui-caps text-text-3">{property.location}</p>
          <p className="numeral mt-2 text-[min(calc(1rem_+_12px),8vw)] text-gold">{formatCurrency(property.price)}</p>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center gap-3">
        <Link href={`/listings/${property.id}`} className="pill pill-ivory">
          View Estate
        </Link>
        <button
          onClick={toggleFavorite}
          aria-pressed={fav}
          aria-label={fav ? "Remove from saved properties" : "Save property"}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-hairline transition-[border-color,transform] duration-150 hover:border-ivory active:scale-95"
        >
          <Heart className={cn("h-4 w-4", fav && "fill-gold text-gold")} strokeWidth={1.75} />
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 md:justify-end">
        <span className="ui-caps rounded-full border border-hairline px-3 py-1 text-text-2">{status}</span>
        <p className="numeral text-sm text-text-3">
          {String(position).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </p>
      </div>
    </div>
  );
}
