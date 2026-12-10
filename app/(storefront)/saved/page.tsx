"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PropertyCard from "@/components/property-cards";
import PageHeader from "@/components/ui/page-header";
import EmptyState from "@/components/ui/empty-state";
import FadeUp from "@/components/motion/fade-up";
import { useAuth } from "@/contexts/auth-context";
import { useAuthDrawer } from "@/contexts/auth-drawer-context";
import { listMyFavorites } from "@/lib/api/customer-portal";
import { getPrimaryImages } from "@/lib/api/properties";
import type { Property } from "@/lib/api/types";

type Loaded = { key: string; list: Property[]; failed: boolean };

export default function SavedProperties() {
  const { user } = useAuth();
  const { open: openAuthDrawer } = useAuthDrawer();
  // Keyed by user + attempt, so "loading" is simply "nothing has arrived for
  // this user and this attempt yet" — no state to reset inside the effect.
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [images, setImages] = useState<Map<string, string | null>>(new Map());
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) return;
    const key = `${user.id}:${attempt}`;
    let cancelled = false;
    listMyFavorites()
      .then(async (list) => {
        if (cancelled) return;
        setLoaded({ key, list, failed: false });
        const imgs = await getPrimaryImages(list.map((p) => p.id));
        if (!cancelled) setImages(imgs);
      })
      .catch(() => !cancelled && setLoaded({ key, list: [], failed: true }));
    return () => {
      cancelled = true;
    };
  }, [user, attempt]);

  const current = user && loaded?.key === `${user.id}:${attempt}` ? loaded : null;
  const loading = !!user && !current;
  const properties = current?.list ?? [];

  return (
    <div className="pb-28">
      <div className="container pt-14 pb-12 md:pt-20 md:pb-16">
        <PageHeader
          label="Your Watchlist"
          title={["Saved", <em key="e">estates</em>]}
          intro="Properties you've saved while browsing the showroom, synced to your account on every device."
          aside={
            user && !loading && properties.length > 0 ? (
              <p className="flex items-baseline gap-3">
                <span className="numeral text-[min(clamp(calc(1rem_+_40px),6vw,5.5rem),var(--cap,100vw))]">{properties.length}</span>
                <span className="label text-text-3">saved</span>
              </p>
            ) : undefined
          }
        />
      </div>

      <div className="container">
        {!user ? (
          <EmptyState
            label="Members"
            title="Sign in to see your saved estates."
            body="Save properties as you browse and pick up where you left off, on any device."
            action={
              <button onClick={() => openAuthDrawer("signin")} className="pill pill-forest">
                <span>Sign in</span>
              </button>
            }
          />
        ) : loading ? (
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading saved estates">
            {[0, 1, 2].map((i) => (
              <li key={i}>
                <div className="aspect-4/5 animate-pulse bg-muted" />
                <div className="mt-4 h-3 w-1/3 animate-pulse bg-muted" />
                <div className="mt-3 h-5 w-3/4 animate-pulse bg-muted" />
              </li>
            ))}
          </ul>
        ) : current?.failed ? (
          <EmptyState
            label="Connection"
            title="We couldn't load your saved estates."
            body="This is usually a brief problem on our side. Please try again in a moment."
            action={
              <button onClick={() => setAttempt((a) => a + 1)} className="pill pill-forest">
                <span>Try again</span>
              </button>
            }
          />
        ) : properties.length === 0 ? (
          <EmptyState
            label="Nothing saved yet"
            title="Your watchlist is empty."
            body="Browse the showroom and tap the heart on any property to keep it here."
            action={
              <Link href="/listings" className="pill pill-forest">
                Browse the showroom
              </Link>
            }
          />
        ) : (
          <ul className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p, i) => (
              <li key={p.id}>
                <FadeUp trigger="mount" delay={Math.min(i, 5) * 0.07}>
                  <PropertyCard property={p} imageUrl={images.get(p.id)} priority={i < 3} />
                </FadeUp>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
