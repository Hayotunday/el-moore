"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, type PanInfo } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { EASE_EDITORIAL } from "@/components/motion/ease";
import { useReducedMotion } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";
import type { PropertyImage } from "@/lib/api/types";
import Photo from "@/components/ui/photo";

/** Apple's momentum projection at the snappier paging rate. */
const project = (v: number, rate = 0.99) => ((v / 1000) * rate) / (1 - rate);
const SPRING = { type: "spring", bounce: 0, duration: 0.6 } as const;

/**
 * Property gallery: one frame at a time, tracking the pointer 1:1, with
 * rubber-band resistance at either end, momentum-projected paging and the
 * release velocity handed to the settle. Arrow keys and thumbnails too.
 */
export default function Gallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const n = images.length;
  const reduce = useReducedMotion();
  const frame = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const x = useMotionValue(0);

  // Keep the track aligned to the active frame when the layout resizes.
  // The index is read through a ref so a slide change doesn't re-run this
  // (which would snap the track and cut the settle spring short).
  const indexRef = useRef(0);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setWidth(w);
      x.set(-indexRef.current * w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [x]);

  const go = (i: number, velocity = 0) => {
    const next = Math.max(0, Math.min(n - 1, i));
    indexRef.current = next;
    setIndex(next);
    animate(x, -next * width, reduce ? { duration: 0 } : { ...SPRING, velocity });
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const landing = info.offset.x + project(info.velocity.x);
    let steps = Math.round(-landing / width);
    if (steps === 0 && (Math.abs(info.velocity.x) > 400 || Math.abs(info.offset.x) > width * 0.2)) {
      steps = info.offset.x < 0 ? 1 : -1;
    }
    go(index + Math.max(-1, Math.min(1, steps)), info.velocity.x);
  };

  if (!n) {
    return (
      <div className="flex aspect-4/5 items-center justify-center bg-forest-900 md:aspect-video">
        <span className="label text-text-3">(Photography coming soon)</span>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} — photographs`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      className="outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <motion.div
        ref={frame}
        className="relative aspect-4/5 overflow-hidden bg-forest-900 md:aspect-video md:max-h-[78vh] md:w-full"
        initial={reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 100% 0%)" }}
        animate={reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" }}
        transition={{ duration: 1.2, ease: EASE_EDITORIAL, delay: 0.15 }}
      >
        <motion.ul
          className={cn("flex h-full", n > 1 && "cursor-grab active:cursor-grabbing")}
          style={{ x, touchAction: "pan-y" }}
          drag={n > 1 ? "x" : false}
          dragConstraints={{ left: -(n - 1) * width, right: 0 }}
          dragElastic={0.12}
          dragMomentum={false}
          onDragEnd={onDragEnd}
        >
          {images.map((img, i) => (
            <li
              key={img.id}
              className="relative h-full w-full shrink-0"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              aria-hidden={i !== index}
            >
              <Photo
                src={img.imageUrl}
                alt={i === index ? `${title}, photograph ${i + 1}` : ""}
                draggable={false}
                fill
                sizes="(min-width: 1536px) 1440px, 100vw"
                quality={82}
                priority={i === 0}
                className="photo-grade pointer-events-none object-cover select-none"
              />
            </li>
          ))}
        </motion.ul>

        {n > 1 && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-forest-950/60 to-transparent" />
            <p className="numeral absolute bottom-5 left-5 text-sm text-ivory" aria-live="polite">
              {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </p>
            <div className="absolute right-5 bottom-4 hidden gap-2 md:flex">
              {[
                { label: "Previous photograph", step: -1, Icon: ArrowLeft },
                { label: "Next photograph", step: 1, Icon: ArrowRight },
              ].map(({ label, step, Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => go(index + step)}
                  disabled={step < 0 ? index === 0 : index === n - 1}
                  aria-label={label}
                  className="glass-forest flex h-11 w-11 items-center justify-center rounded-full text-ivory transition-[opacity,transform] duration-150 active:scale-95 disabled:opacity-35"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </button>
              ))}
            </div>
          </>
        )}
      </motion.div>

      {n > 1 && (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photograph ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "relative h-16 w-24 shrink-0 overflow-hidden transition-opacity duration-300",
                i === index ? "opacity-100" : "opacity-45 hover:opacity-80",
              )}
            >
              <Photo src={img.imageUrl} alt="" fill sizes="96px" className="photo-grade object-cover" />
              {i === index && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-gold" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
