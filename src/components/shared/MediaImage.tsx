import Image from "next/image";
import { mediaUrl } from "@/services/media-service";
import { LandscapeArt, paletteFor } from "./LandscapeArt";

/**
 * A photograph from Supabase Storage, filling its (relatively positioned) parent.
 * Falls back to a brand illustration when no photograph exists yet.
 */
export function MediaImage({
  path,
  alt,
  sizes,
  priority = false,
  seed = "vayora",
  className = "",
}: {
  path: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  seed?: string;
  className?: string;
}) {
  const url = mediaUrl(path);
  if (!url) {
    return (
      <div className={`absolute inset-0 ${className}`} role="img" aria-label={`${alt} (photograph coming soon)`}>
        <LandscapeArt palette={paletteFor(seed)} />
      </div>
    );
  }
  return (
    <Image src={url} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
  );
}
