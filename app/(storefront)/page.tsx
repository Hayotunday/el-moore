"use client";

import { useEffect, useMemo, useState } from "react";
import Hero from "@/components/home/hero";
import About from "@/components/home/about";
import Stats from "@/components/home/stats";
import Showroom from "@/components/home/showroom";
// import Pillars from "@/components/home/pillars"; // hidden for now, see below
// import Process from "@/components/home/process"; // hidden for now, see below
// import Faq from "@/components/home/faq"; // hidden for now, see below
import Newsletter from "@/components/home/newsletter";
import { listPublicProperties, getPrimaryImages } from "@/lib/api/properties";
import type { Property } from "@/lib/api/types";

/** How many live properties the showroom carousel features. */
const SHOWROOM_COUNT = 5;

export default function Lobby() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [images, setImages] = useState<Map<string, string | null>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    listPublicProperties()
      .then(async (p) => {
        if (cancelled) return;
        setProperties(p);
        setLoading(false);
        const featured = p
          .filter((prop) => prop.status === "AVAILABLE")
          .slice(0, SHOWROOM_COUNT);
        const imgs = await getPrimaryImages(featured.map((prop) => prop.id));
        if (!cancelled) setImages(imgs);
      })
      .catch(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const available = useMemo(
    () => properties.filter((p) => p.status === "AVAILABLE"),
    [properties],
  );
  const cities = useMemo(
    () => new Set(properties.map((p) => p.location.split(",")[0].trim())).size,
    [properties],
  );

  return (
    // Dark editorial canvas; pulls up under the fixed navbar so the hero
    // card fills the first screen.
    <div className="theme-dark -mt-(--nav-h)">
      <Hero />
      <About />
      <Stats
        liveListings={available.length}
        locations={cities}
        assetsCurated={properties.length}
      />
      <Showroom
        properties={available.slice(0, SHOWROOM_COUNT)}
        images={images}
        loading={loading}
      />
      {/* Hidden for now: "A vision of verified ownership" and the pillar
          panels ("At El-Moore, we believe a title is more than paper…").
          Uncomment to bring it back.
      <Pillars />
      */}
      {/* Hidden for now: "How you own with El-Moore". Uncomment to bring it back.
      <Process />
      */}
      {/* Hidden for now: "(Questions) Before you reach out" FAQ.
          Uncomment to bring it back.
      <Faq />
      */}
      <Newsletter />
    </div>
  );
}
