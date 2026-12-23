// the two exported widths and the larger one's height, as public/images holds them
const PHOTOS = {
  "about/prathyusha-galidevara": [480, 900, 900],
  "home/hero": [600, 960, 960],
  "home/her-break": [960, 1200, 670],
  "home/her-desk": [960, 1200, 896],
  "home/live-interview": [960, 1200, 896],
  "home/post-a-job": [960, 1200, 670],
  "home/reach-out": [960, 1200, 670],
  "home/resume-pile": [960, 1200, 896],
  "home/review-interview": [960, 1200, 670],
  "home/shortlist": [960, 1200, 670],
  "home/team-review": [960, 1200, 896],
  "home/unlock-podium": [960, 1200, 675],
} as const

export type PhotoName = keyof typeof PHOTOS

export const photoSize = (name: PhotoName) => {
  const [, width, height] = PHOTOS[name]
  return { width, height }
}

export const photoSrcSet = (name: PhotoName, type: "avif" | "webp") => {
  const [small, large] = PHOTOS[name]
  return `/images/${name}-${small}.${type} ${small}w, /images/${name}-${large}.${type} ${large}w`
}
