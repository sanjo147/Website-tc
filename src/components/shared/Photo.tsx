import Image from "next/image";
import type { Photo as PhotoData } from "@/content/site";

/** A local photograph that fills its (relatively positioned) parent. */
export function Photo({
  photo,
  sizes,
  priority = false,
  className = "",
}: {
  photo: PhotoData;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return <Image src={photo.src} alt={photo.alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}
