import type { StaticImageData } from "next/image";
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
  // Residence renders: the home header, About, and the sign-in pages.
  residenceMarble: {
    src: residenceMarble,
    alt: "A modern two-storey residence with white marble cladding, timber panels and a lit balcony, behind a landscaped front garden at dusk",
  },
  residenceDriveway: {
    src: residenceDriveway,
    alt: "A modern two-storey residence with a cantilevered lit balcony and palm trees, cars parked in the driveway at dusk",
  },
  officeTower: { src: officeTower, alt: "A glass-fronted office building" },
} satisfies Record<string, BrandPhoto>;
