"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionLabel from "@/components/ui/section-label";
import EmptyState from "@/components/ui/empty-state";
import RevealText from "@/components/motion/reveal-text";
import RevealImage from "@/components/motion/reveal-image";
import FadeUp from "@/components/motion/fade-up";
import DrawLine from "@/components/motion/draw-line";
import Newsletter from "@/components/home/newsletter";
import { excerpt, readingTime } from "@/components/blog/excerpt";
import { listPublishedPosts } from "@/lib/api/blog";
import { formatDate } from "@/lib/utils";
import type { BlogPost } from "@/lib/api/types";
import Photo from "@/components/ui/photo";
import { useDarkUnderNav } from "@/components/nav-theme";

const MASTERCLASS = [
  {
    tag: "Getting started",
    title: "Understanding the Certificate of Occupancy",
    body: "The vital document every Nigerian land investor must master before committing capital.",
  },
  {
    tag: "Title",
    title: "Governor's Consent, explained",
    body: "Why title perfection matters before you sign.",
  },
  {
    tag: "Process",
    title: "Due diligence before you buy",
    body: "The verification steps El-Moore runs on every listing.",
  },
];

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listPublishedPosts()
      .then((p) => !cancelled && (setPosts(p), setFailed(false)))
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const [featured, ...rest] = posts;
  // The forest band at the foot of the page: the navbar turns forest while
  // it overlaps it, so the bar stays legible on both surfaces.
  const bandRef = useRef<HTMLDivElement>(null);
  useDarkUnderNav(bandRef);

  return (
    <div>
      <section className="container pt-16 pb-16 md:pt-24 md:pb-24">
        <SectionLabel className="mb-8">The El-Moore Academy</SectionLabel>
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-8">
          <RevealText
            as="h1"
            trigger="mount"
            lines={[
              "Insights for the",
              <em key="d">discerning</em>,
              "investor",
            ]}
            className="display text-[min(clamp(calc(1rem_+_28px),7vw,6.5rem),var(--cap,100vw))] lg:col-span-8"
          />
          <FadeUp trigger="mount" delay={0.35} className="lg:col-span-4">
            <p className="body-editorial">
              Analysis on land, title and long-term value from the El-Moore
              editorial desk.
            </p>
          </FadeUp>
        </div>
      </section>

      {loading ? (
        <section
          className="container pb-28"
          aria-busy="true"
          aria-label="Loading articles"
        >
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="aspect-4/3 animate-pulse bg-paper-200 lg:col-span-7" />
            <div className="space-y-4 lg:col-span-5">
              <div className="h-4 w-32 animate-pulse bg-paper-200" />
              <div className="h-12 w-full animate-pulse bg-paper-200" />
              <div className="h-24 w-5/6 animate-pulse bg-paper-200" />
            </div>
          </div>
        </section>
      ) : failed ? (
        <section className="container pb-28">
          <EmptyState
            label="Connection"
            title="We couldn't load the articles."
            body="This is usually a brief problem on our side. Please try again in a moment."
            action={
              <button
                onClick={() => {
                  setLoading(true);
                  setAttempt((a) => a + 1);
                }}
                className="pill pill-forest"
              >
                <span>Try again</span>
              </button>
            }
          />
        </section>
      ) : !featured ? (
        <section className="container pb-28">
          <EmptyState
            label="Coming soon"
            title="The first articles are being written."
            body="Subscribe to the Curator's Digest below and we'll send them to you as they're published."
          />
        </section>
      ) : (
        <>
          {/* Featured */}
          <section className="container pb-28 md:pb-36">
            <Link
              href={`/blog/${featured.slug}`}
              className="group grid items-end gap-10 outline-none focus-visible:ring-2 focus-visible:ring-ring lg:grid-cols-12 lg:gap-8"
            >
              <div className="relative lg:col-span-7">
                {featured.coverImageUrl ? (
                  <RevealImage
                    src={featured.coverImageUrl}
                    alt={featured.title}
                    trigger="mount"
                    delay={0.2}
                    priority
                    className="aspect-4/3 w-full"
                    imgClassName="photo-grade"
                  />
                ) : (
                  <div className="flex aspect-4/3 items-center justify-center bg-paper-200">
                    <span className="label text-text-3">
                      (El-Moore Academy)
                    </span>
                  </div>
                )}
              </div>
              <FadeUp trigger="mount" delay={0.45} className="lg:col-span-5">
                <p className="ui-caps flex gap-3 text-text-3">
                  <span className="text-gold-ink">Featured</span>
                  {featured.publishedAt && (
                    <span>{formatDate(featured.publishedAt)}</span>
                  )}
                  <span>{readingTime(featured.content)} min read</span>
                </p>
                <h2 className="headline mt-5 text-[min(clamp(calc(1rem_+_14.4px),3vw,2.75rem),var(--cap,100vw))] font-light normal-case underline-offset-[0.15em] decoration-1 group-hover:underline">
                  {featured.title}
                </h2>
                <p className="body-editorial mt-5">
                  {excerpt(featured.content, 260)}
                </p>
                <span className="ui-caps mt-8 inline-flex items-center gap-2 text-forest-900">
                  Read the article
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.5}
                  />
                </span>
              </FadeUp>
            </Link>
          </section>

          {rest.length > 0 && (
            <section className="container pb-28 md:pb-36">
              <DrawLine className="mb-12" />
              <div className="mb-12 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
                <div>
                  <SectionLabel className="mb-5">The Newsroom</SectionLabel>
                  <RevealText
                    lines={["More", <em key="m">insights</em>]}
                    className="display text-[min(clamp(calc(1rem_+_16px),3.6vw,3.25rem),var(--cap,100vw))]"
                  />
                </div>
              </div>
              <ul className="grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post, i) => (
                  <li key={post.id}>
                    <FadeUp delay={(i % 3) * 0.08}>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="group block outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <div className="relative aspect-3/2 overflow-hidden bg-paper-200">
                          {post.coverImageUrl ? (
                            <Photo
                              src={post.coverImageUrl}
                              alt=""
                              fill
                              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                              className="photo-grade object-cover transition-transform duration-900 ease-(--ease-editorial) group-hover:scale-[1.04]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <span className="label text-text-3">
                                (Academy)
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="ui-caps mt-5 text-caption text-text-3">
                          {post.publishedAt
                            ? formatDate(post.publishedAt)
                            : "Academy"}{" "}
                          — {readingTime(post.content)} min
                        </p>
                        <h3 className="mt-2 font-serif text-[1.35rem] leading-[1.2] font-light underline-offset-4 decoration-1 group-hover:underline">
                          {post.title}
                        </h3>
                        <p className="mt-3 text-callout leading-relaxed text-text-2">
                          {excerpt(post.content, 140)}
                        </p>
                      </Link>
                    </FadeUp>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {/* The touch of green: masterclass and newsletter share one forest band. */}
      <div ref={bandRef} className="theme-dark bg-forest-900 text-foreground">
        {/* Legal masterclass */}
        <section>
          <div className="container grid gap-12 py-28 md:py-36 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-5">
              <SectionLabel className="mb-8">Legal Masterclass</SectionLabel>
              <RevealText
                lines={["Know the", <em key="p">paperwork</em>]}
                className="display text-[min(clamp(calc(1rem_+_22.4px),4.8vw,4.25rem),var(--cap,100vw))]"
              />
              <FadeUp className="mt-6">
                <p className="body-editorial max-w-[40ch]">
                  Asset protection and regulatory frameworks every investor
                  should know before committing capital.
                </p>
              </FadeUp>
            </div>
            <ol className="lg:col-span-6 lg:col-start-7">
              {MASTERCLASS.map((m, i) => (
                <li
                  key={m.title}
                  className="grid grid-cols-[3.5rem_1fr] border-t border-hairline py-8 last:border-b"
                >
                  <span className="label pt-1 text-gold">
                    ({String(i + 1).padStart(2, "0")})
                  </span>
                  <FadeUp delay={i * 0.08}>
                    <p className="ui-caps text-caption text-text-3">{m.tag}</p>
                    <h3 className="mt-2 font-serif text-[min(clamp(calc(1rem_+_4.8px),2vw,1.6rem),var(--cap,100vw))] leading-tight font-light">
                      {m.title}
                    </h3>
                    <p className="mt-2 text-callout leading-relaxed text-text-2">
                      {m.body}
                    </p>
                  </FadeUp>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <Newsletter />
      </div>
    </div>
  );
}
