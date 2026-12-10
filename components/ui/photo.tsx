import Image, { type ImageProps } from "next/image";

// Hosts the Next image optimiser may fetch from (mirrors next.config.ts
// images.remotePatterns). Anything else is served as-is rather than erroring,
// e.g. if NEXT_PUBLIC_R2_PUBLIC_BASE_URL points somewhere new.
const OPTIMIZABLE = /^(\/(?!\/)|https:\/\/[^/]+\.r2\.dev\/)/;

/**
 * The one way to put a photograph on the page: next/image, so every photo
 * ships as AVIF/WebP at the size the layout actually needs (pass `sizes`),
 * lazy-loads unless `priority`, and — for local imports — fades in from a
 * blurred placeholder instead of popping.
 */
export default function Photo({
  src,
  alt,
  placeholder,
  quality = 70,
  ...props
}: ImageProps) {
  const isStatic = typeof src === "object";
  const optimizable = isStatic || OPTIMIZABLE.test(String(src));
  return (
    <Image
      src={src}
      alt={alt}
      unoptimized={!optimizable}
      quality={quality}
      placeholder={placeholder ?? (isStatic ? "blur" : "empty")}
      {...props}
    />
  );
}
