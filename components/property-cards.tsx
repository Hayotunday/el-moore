"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/auth-context";
import { useAuthDrawer } from "@/contexts/auth-drawer-context";
import { addFavorite, removeFavorite } from "@/lib/api/customer-portal";
import { cn, formatCurrency } from "@/lib/utils";
import type { Property } from "@/lib/api/types";
import Photo from "@/components/ui/photo";

export const statusLabel = (status: Property["status"]) =>
  status === "AVAILABLE" ? "Available" : status === "RESERVED" ? "Reserved" : "Sold";

/**
 * Editorial property card — no box: a tall graded photograph, then the
 * location, a serif title and the price. Works on paper and on dark.
 */
export default function PropertyCard({
  property,
  imageUrl,
  priority = false,
}: {
  property: Property;
  imageUrl?: string | null;
  /** Eager-load the image (first row above the fold). */
  priority?: boolean;
}) {
  const { user } = useAuth();
  const { open: openAuthDrawer } = useAuthDrawer();
  // Local override so the heart flips instantly on tap; otherwise follows the
  // server's isFavorited (attached per-item for a signed-in customer).
  const [favOverride, setFavOverride] = useState<boolean | null>(null);
  const fav = favOverride ?? property.isFavorited ?? false;

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      openAuthDrawer("signin");
      return;
    }
    const next = !fav;
    setFavOverride(next);
    try {
      if (next) await addFavorite(property.id);
      else await removeFavorite(property.id);
    } catch (err) {
      setFavOverride(!next);
      toast.error(err instanceof Error ? err.message : "Could not update favorites.");
    }
  };

  const sold = property.status === "SOLD";

  return (
    <Link
      href={`/listings/${property.id}`}
      className="group block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-4/5 overflow-hidden bg-muted">
        {imageUrl ? (
          <Photo
            src={imageUrl}
            alt={property.title}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className={cn(
              "photo-grade object-cover transition-transform duration-900 ease-(--ease-editorial) group-hover:scale-[1.04]",
              sold && "grayscale-[0.6]",
            )}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="label text-text-3">(El-Moore)</span>
          </div>
        )}

        <span
          className={cn(
            "ui-caps absolute top-3 left-3 rounded-full px-3 py-1.5 text-caption",
            property.status === "AVAILABLE"
              ? "bg-paper/90 text-forest-900"
              : "bg-forest-950/70 text-ivory backdrop-blur-sm",
          )}
        >
          {statusLabel(property.status)}
        </span>

        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-pressed={fav}
          aria-label={fav ? `Remove ${property.title} from saved` : `Save ${property.title}`}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-paper/90 text-forest-900 transition-transform duration-150 active:scale-90"
        >
          <Heart
            className={cn("h-4 w-4", fav && "fill-forest-900")}
            strokeWidth={1.75}
          />
        </button>
      </div>

      <div className="pt-4">
        <p className="ui-caps text-caption text-text-3">{property.location}</p>
        <h3 className="mt-1.5 font-serif text-[1.3rem] leading-[1.15] font-light underline-offset-4 decoration-1 group-hover:underline">
          {property.title}
        </h3>
        <p className={cn("numeral mt-3 text-[1.1rem] text-emphasis", sold && "text-text-3")}>
          {formatCurrency(property.price)}
        </p>
      </div>
    </Link>
  );
}
