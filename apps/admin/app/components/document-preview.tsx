import { useState } from "react"
import { FileX, RotateCw, ZoomIn, ZoomOut } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Button, buttonVariants } from "@workspace/ui/components/button"

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4]

function kindOf(url: string) {
  const path = new URL(url).pathname.toLowerCase()
  if (path.endsWith(".pdf")) return "pdf"
  if (/\.docx?$/.test(path)) return "word"
  if (/\.(png|jpe?g|webp|gif|avif|bmp)$/.test(path)) return "image"
  return "unknown"
}

/**
 * The whole picture at 100%, never above its own size; zoom scales from there.
 * Container units do the fitting, so it follows the viewer without measuring it.
 */
function fitted(width: number, height: number, zoom: number) {
  const ratio = width / height
  return {
    width: `calc(min(100cqw, 100cqh * ${ratio}, ${width}px) * ${zoom})`,
    aspectRatio: ratio,
  }
}

export function Preview({ url, label }: { url: string; label: string }) {
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [failed, setFailed] = useState(false)
  const [size, setSize] = useState<{ width: number; height: number }>()
  const kind = kindOf(url)
  const zoomIndex = ZOOM_STEPS.indexOf(zoom)
  const sideways = rotation % 180 !== 0

  if (kind === "pdf")
    return (
      <iframe
        // hides the browser viewer's thumbnails and fits the page to the width
        src={`${url}#navpanes=0&view=FitH`}
        title={label}
        className="size-full bg-muted"
        referrerPolicy="no-referrer"
      />
    )

  if (failed || kind === "word")
    return (
      <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-muted-foreground">
        <FileX className="size-8" />
        This file can&apos;t be previewed here.
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Open in new tab
        </a>
      </div>
    )

  return (
    <div className="relative size-full">
      <div
        role="region"
        aria-label={`${label} preview`}
        // reachable by keyboard only while there is something to scroll
        tabIndex={zoom > 1 ? 0 : undefined}
        className="@container-size flex size-full overflow-auto bg-muted/40 p-4 pb-16"
      >
        <div
          // min sizes off, or the turned picture would stretch the frame
          className="m-auto flex min-h-0 min-w-0 shrink-0 items-center justify-center"
          style={
            size
              ? fitted(
                  sideways ? size.height : size.width,
                  sideways ? size.width : size.height,
                  zoom
                )
              : { width: "100%", height: "100%" }
          }
        >
          <img
            src={url}
            alt={label}
            referrerPolicy="no-referrer"
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget
              if (naturalWidth && naturalHeight)
                setSize({ width: naturalWidth, height: naturalHeight })
            }}
            onError={() => {
              setFailed(true)
            }}
            className="max-w-none shrink-0 object-contain"
            style={{
              // turned sideways, the picture's own box is the frame's with sides swapped
              width:
                size && sideways
                  ? `${(size.width / size.height) * 100}%`
                  : "100%",
              height:
                size && sideways
                  ? `${(size.height / size.width) * 100}%`
                  : "100%",
              transform: `rotate(${rotation}deg)`,
            }}
          />
        </div>
      </div>
      <div className="absolute inset-s-1/2 bottom-3 flex -translate-x-1/2 items-center gap-1 rounded-lg border bg-background/95 p-1 shadow-sm">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Zoom out"
          disabled={zoomIndex <= 0}
          onClick={() => {
            setZoom(ZOOM_STEPS[zoomIndex - 1] ?? zoom)
          }}
        >
          <ZoomOut />
        </Button>
        <button
          type="button"
          className="w-12 text-center text-xs tabular-nums"
          onClick={() => {
            setZoom(1)
            setRotation(0)
          }}
          aria-label="Reset zoom and rotation"
        >
          {Math.round(zoom * 100)}%
        </button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Zoom in"
          disabled={zoomIndex >= ZOOM_STEPS.length - 1}
          onClick={() => {
            setZoom(ZOOM_STEPS[zoomIndex + 1] ?? zoom)
          }}
        >
          <ZoomIn />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Rotate"
          onClick={() => {
            setRotation((value) => (value + 90) % 360)
          }}
        >
          <RotateCw />
        </Button>
      </div>
    </div>
  )
}
