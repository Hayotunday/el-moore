"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listMyFavorites } from "@/lib/api/customer-portal";

/**
 * Just the count/list of the signed-in customer's favorited property IDs —
 * for the navbar badge and the profile page's "N saved properties" line.
 * Toggling a favorite from a property card no longer goes through this hook:
 * listPublicProperties() now attaches `isFavorited` to each property for a
 * signed-in customer, so PropertyCard (and the homepage's featured card)
 * read/flip that field directly and call addFavorite()/removeFavorite() from
 * lib/api/customer-portal.ts themselves, rather than sharing global toggle
 * state here.
 */
export function useFavorites() {
  const { user } = useAuth();
  // Keyed by user: whatever arrived for someone else (or before sign-out)
  // simply doesn't count, so nothing needs resetting inside the effect.
  const [loaded, setLoaded] = useState<{ userId: string; ids: string[] } | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    listMyFavorites()
      .then((properties) => !cancelled && setLoaded({ userId: user.id, ids: properties.map((p) => p.id) }))
      .catch(() => !cancelled && setLoaded({ userId: user.id, ids: [] }));
    return () => {
      cancelled = true;
    };
  }, [user]);

  const current = user && loaded?.userId === user.id ? loaded : null;
  const favorites = current?.ids ?? [];
  const isLoading = !!user && !current;

  return { favorites, isLoading };
}
