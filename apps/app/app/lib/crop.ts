export interface PixelArea {
  x: number
  y: number
  width: number
  height: number
}

// zoom stops where the crop would be upscaled past `output`, but 2× is always
// allowed so a small image can still be framed
export const maxZoomFor = (width: number, height: number, output: number) =>
  Math.min(4, Math.max(2, Math.min(width, height) / output))

/** Draws `area` of an already oriented image into a square JPEG of `size` pixels. */
export function cropImage(
  image: CanvasImageSource,
  area: PixelArea,
  size: number,
  name: string
): Promise<File> {
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  if (!ctx) return Promise.reject(new Error("canvas unavailable"))
  // JPEG has no alpha; transparent PNG areas would otherwise turn black
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, size, size)
  ctx.drawImage(
    image,
    area.x,
    area.y,
    area.width,
    area.height,
    0,
    0,
    size,
    size
  )
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(new File([blob], name, { type: "image/jpeg" }))
        else reject(new Error("encoding failed"))
      },
      "image/jpeg",
      0.9
    )
  })
}
