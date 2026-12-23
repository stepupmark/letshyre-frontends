import { photoSize, photoSrcSet } from "@/lib/photos"

export const HERO_SIZES = [
  "(min-width: 80rem) 32rem",
  "(min-width: 64rem) 28rem",
  "24rem",
].join(", ")

// the hero photo leads the first screen only where scenes pin; keep in step with `pin` in app.css
export const heroPreload = () => [
  {
    rel: "preload",
    as: "image",
    type: "image/avif",
    href: `/images/home/hero-${photoSize("home/hero").width}.avif`,
    imageSrcSet: photoSrcSet("home/hero", "avif"),
    imageSizes: HERO_SIZES,
    media: [
      "(min-width: 64rem)",
      "(min-height: 42rem)",
      "(prefers-reduced-motion: no-preference)",
    ].join(" and "),
  },
]
