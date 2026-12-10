"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import EmptyState from "@/components/ui/empty-state";
import SectionLabel from "@/components/ui/section-label";
import RevealText from "@/components/motion/reveal-text";
import RevealImage from "@/components/motion/reveal-image";
import FadeUp from "@/components/motion/fade-up";
import { readingTime } from "@/components/blog/excerpt";
import { getPostBySlug } from "@/lib/api/blog";
import { formatDate } from "@/lib/utils";
import type { BlogPost } from "@/lib/api/types";

/** Article — set on paper for long-form reading. */
export default function Article() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let cancelled = false;
    getPostBySlug(slug)
      .then((p) => {
        if (cancelled) return;
        setPost(p);
        setState(p ? "ready" : "missing");
      })
      .catch(() => !cancelled && setState("missing"));
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state === "loading") {
    return (
      <div className="container max-w-3xl py-24" aria-busy="true" aria-label="Loading article">
        <div className="h-3 w-40 animate-pulse bg-muted" />
        <div className="mt-8 h-14 w-full animate-pulse bg-muted" />
        <div className="mt-3 h-14 w-2/3 animate-pulse bg-muted" />
        <div className="mt-14 space-y-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-4 animate-pulse bg-muted" style={{ width: `${90 - i * 6}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (state === "missing" || !post) {
    return (
      <div className="container py-24">
        <EmptyState
          label="Not found"
          title="We couldn't find that article."
          body="It may have been unpublished, or the link may be incomplete."
          action={
            <Link href="/blog" className="pill pill-forest">
              Back to the Academy
            </Link>
          }
        />
      </div>
    );
  }

  const paragraphs = post.content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <article className="pb-28">
      <header className="container max-w-4xl pt-12 pb-14 md:pt-20">
        <Link
          href="/blog"
          className="ui-caps inline-flex items-center gap-2 text-text-2 transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> The Academy
        </Link>
        <SectionLabel className="mt-12 mb-6">
          {post.publishedAt ? formatDate(post.publishedAt) : "The El-Moore Academy"}
        </SectionLabel>
        <RevealText
          as="h1"
          trigger="mount"
          lines={[post.title]}
          className="display text-[min(clamp(calc(1rem_+_20px),5vw,4.25rem),var(--cap,100vw))] normal-case"
        />
        <FadeUp trigger="mount" delay={0.3}>
          <p className="ui-caps mt-8 text-text-3">{readingTime(post.content)} min read</p>
        </FadeUp>
      </header>

      {post.coverImageUrl && (
        <div className="container max-w-6xl">
          <RevealImage
            src={post.coverImageUrl}
            alt=""
            trigger="mount"
            delay={0.2}
            priority
            className="aspect-video w-full"
            imgClassName="photo-grade"
          />
        </div>
      )}

      <FadeUp trigger="mount" delay={0.4} className="container mt-16 max-w-[68ch]">
        <div className="space-y-6 text-[1.06rem] leading-[1.75] text-foreground/85">
          {paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? "font-serif text-[1.35rem] leading-[1.55] font-light text-foreground" : undefined}>
              {p}
            </p>
          ))}
        </div>
        <div className="hairline mt-16 h-px" />
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
          <p className="font-serif text-xl font-light">
            Ready to see a <em>verified</em> estate?
          </p>
          <Link href="/listings" className="pill pill-forest">
            Browse the showroom
          </Link>
        </div>
      </FadeUp>
    </article>
  );
}
