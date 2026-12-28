import { cn } from "@workspace/ui/lib/utils"
import { preload } from "react-dom"

import { type PhotoName, photoSize, photoSrcSet } from "@/lib/photos"

/** A photo from public/images in AVIF and WebP at two widths. */
export function Photo({
  name,
  alt,
  sizes,
  priority,
  lazy = !priority,
  className,
}: {
  name: PhotoName
  alt: string
  sizes: string
  priority?: boolean
  lazy?: boolean
  className?: string
}) {
  const { width, height } = photoSize(name)
  const avif = photoSrcSet(name, "avif")
  if (priority) {
    preload(`/images/${name}-${width}.avif`, {
      as: "image",
      type: "image/avif",
      imageSrcSet: avif,
      imageSizes: sizes,
      fetchPriority: "high",
    })
  }

  return (
    <picture className={cn("block overflow-hidden bg-muted", className)}>
      <source type="image/avif" srcSet={avif} sizes={sizes} />
      <img
        src={`/images/${name}-${width}.webp`}
        srcSet={photoSrcSet(name, "webp")}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={lazy ? "lazy" : "eager"}
        fetchPriority={priority ? "high" : "auto"}
        className="size-full object-cover"
      />
    </picture>
  )
}
