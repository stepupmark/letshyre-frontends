import { useTranslation } from "@workspace/i18n/react"
import { Alert, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Slider } from "@workspace/ui/components/slider"
import { ImageOff, RotateCcw, ZoomIn, ZoomOut } from "lucide-react"
import { useId, useRef, useState, type RefObject } from "react"
import Cropper, { type Area, type Point } from "react-easy-crop"

import { cropImage, maxZoomFor } from "@/lib/crop"

const CENTER: Point = { x: 0, y: 0 }
const ZOOM_STEP = 0.25

/** Square crop of an image URL, saved as a `size` × `size` JPEG. Lazy-load it. */
export function ImageCrop({
  image: src,
  title,
  size,
  name,
  onSave,
  onCancel,
}: {
  image: string
  title: string
  size: number
  name: string
  onSave: (file: File) => void
  onCancel: () => void
}) {
  const { t } = useTranslation("common")
  const hintId = useId()
  const zoomId = useId()
  const [crop, setCrop] = useState(CENTER)
  const [zoom, setZoom] = useState(1)
  const [maxZoom, setMaxZoom] = useState(1)
  const [area, setArea] = useState<Area | null>(null)
  const [failed, setFailed] = useState(false)
  const [saving, setSaving] = useState(false)
  const image = useRef<RefObject<HTMLImageElement | null>>(null)

  const zoomTo = (value: number) => {
    setZoom(Math.min(maxZoom, Math.max(1, value)))
  }

  const save = async () => {
    const img = image.current?.current
    if (!img || !area) return
    setSaving(true)
    try {
      onSave(await cropImage(img, area, size, name))
    } catch {
      setFailed(true)
      setSaving(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onCancel()
      }}
    >
      <DialogContent className="flex h-dvh max-h-dvh max-w-none flex-col gap-4 rounded-none sm:h-auto sm:max-w-md sm:rounded-xl">
        <DialogHeader>
          <DialogTitle className="text-base">{title}</DialogTitle>
          <DialogDescription id={hintId}>
            {t("imageCrop.hint")}
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col justify-center sm:flex-none">
          {failed ? (
            <Alert>
              <ImageOff />
              <AlertTitle>{t("imageCrop.failed")}</AlertTitle>
            </Alert>
          ) : (
            <div className="relative mx-auto aspect-square w-full max-w-[60dvh] overflow-hidden rounded-lg bg-muted">
              <Cropper
                image={src}
                crop={crop}
                zoom={zoom}
                minZoom={1}
                maxZoom={maxZoom}
                aspect={1}
                cropShape="round"
                objectFit="cover"
                showGrid={false}
                keyboardStep={10}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => {
                  setArea(pixels)
                }}
                onMediaLoaded={(media) => {
                  setMaxZoom(
                    maxZoomFor(media.naturalWidth, media.naturalHeight, size)
                  )
                }}
                setImageRef={(ref) => {
                  image.current = ref
                }}
                mediaProps={{
                  onError: () => {
                    setFailed(true)
                  },
                }}
                cropperProps={{
                  role: "group",
                  "aria-label": t("imageCrop.area"),
                  "aria-describedby": hintId,
                }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span id={zoomId} className="sr-only">
            {t("imageCrop.zoom")}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("imageCrop.zoomOut")}
            disabled={failed || zoom <= 1}
            onClick={() => {
              zoomTo(zoom - ZOOM_STEP)
            }}
          >
            <ZoomOut />
          </Button>
          <Slider
            aria-labelledby={zoomId}
            min={1}
            max={maxZoom}
            step={0.01}
            value={[zoom]}
            disabled={failed || maxZoom <= 1}
            onValueChange={(value: number | readonly number[]) => {
              zoomTo(typeof value === "number" ? value : (value[0] ?? 1))
            }}
            className="py-3 **:data-[slot=slider-thumb]:size-5 **:data-[slot=slider-thumb]:border-2 **:data-[slot=slider-thumb]:border-primary **:data-[slot=slider-thumb]:bg-background"
          />
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("imageCrop.zoomIn")}
            disabled={failed || zoom >= maxZoom}
            onClick={() => {
              zoomTo(zoom + ZOOM_STEP)
            }}
          >
            <ZoomIn />
          </Button>
        </div>

        <DialogFooter className="mt-auto flex-row items-center rounded-none pb-[max(1rem,env(safe-area-inset-bottom))] sm:mt-0 sm:rounded-b-xl">
          <Button
            variant="ghost"
            className="me-auto max-md:h-11"
            disabled={failed}
            onClick={() => {
              setCrop(CENTER)
              setZoom(1)
            }}
          >
            <RotateCcw />
            {t("imageCrop.reset")}
          </Button>
          <Button variant="outline" className="max-md:h-11" onClick={onCancel}>
            {t("imageCrop.cancel")}
          </Button>
          <Button
            className="max-md:h-11"
            disabled={failed || !area || saving}
            onClick={() => void save()}
          >
            {t("imageCrop.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
