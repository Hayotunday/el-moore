import type { StaticImageData } from "next/image";
import villaTwilight from "@/public/assets/villa-twilight.jpg";
import villaDusk from "@/public/assets/hero-bg.jpg";
import livingRoom from "@/public/assets/living-room-lagoon.jpg";
import poolVilla from "@/public/assets/villa-pool-golden.jpg";
import townhouses from "@/public/assets/property-3.jpg";
import officeTower from "@/public/assets/identity-hero.jpg";
import residenceMarble from "@/public/assets/residence-marble.jpg";
import residenceDriveway from "@/public/assets/residence-driveway.jpg";

export interface BrandPhoto {
  src: StaticImageData;
  /** Describes what is actually in the frame. */
  alt: string;
}

/**
 * The brand photo library: every marketing photograph on the site, in one
 * place, with alt text that describes the picture. Swap a file here and every
 * page that uses it follows. (Listing and blog photos come from the API.)
 */
export const photos = {
  // Home header (hero) slides.
  residenceMarble: {
    src: residenceMarble,
    alt: "A modern two-storey residence with white marble cladding, timber panels and a lit balcony, behind a landscaped front garden at dusk",
  },
  residenceDriveway: {
    src: residenceDriveway,
    alt: "A modern two-storey residence with a cantilevered lit balcony and palm trees, cars parked in the driveway at dusk",
  },
  featured: {
    src: villaTwilight,
    alt: "A lit two-storey villa with stone cladding and a reflecting pool among palms at twilight",
  },
  villaDusk: {
    src: villaDusk,
    alt: "A two-storey villa with an infinity pool and gardens at dusk",
  },
  livingRoom: {
    src: livingRoom,
    alt: "A living room at golden hour with an ivory sofa and green velvet armchair, overlooking the lagoon",
  },
  poolVilla: {
    src: poolVilla,
    alt: "A white two-storey villa with a long pool and sun loungers, lit by the evening sun",
  },
  townhouses: {
    src: townhouses,
    alt: "Terracotta townhouses around a landscaped courtyard",
  },
  officeTower: { src: officeTower, alt: "A glass-fronted office building" },
} satisfies Record<string, BrandPhoto>;
