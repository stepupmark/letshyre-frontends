import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { Spinner } from "@workspace/ui/components/spinner"
import { PictureInPicture2, RotateCcw, RotateCw } from "lucide-react"

import { useDelayed } from "@/hooks/use-delayed"

import type { useRecording } from "../../hooks/use-recording"
import { SKIP, SPEEDS } from "../../lib/recording"

export function RecordingControls({
  player,
}: {
  player: Omit<
    ReturnType<typeof useRecording>,
    "attach" | "handlers" | "onKeyDown"
  >
}) {
  const { t, i18n } = useTranslation("scorecard")
  const loading = useDelayed(!player.ready || player.busy)
  const number = new Intl.NumberFormat(i18n.language)
  const speeds = SPEEDS.map((speed) => ({
    value: String(speed),
    label: t("recording.speedValue", { speed: number.format(speed) }),
  }))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label={t("recording.back", { seconds: SKIP })}
          title={t("recording.back", { seconds: SKIP })}
          disabled={!player.ready}
          onClick={() => {
            player.skip(-SKIP)
          }}
        >
          <RotateCcw />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label={t("recording.forward", { seconds: SKIP })}
          title={t("recording.forward", { seconds: SKIP })}
          disabled={!player.ready}
          onClick={() => {
            player.skip(SKIP)
          }}
        >
          <RotateCw />
        </Button>
        <Select
          items={speeds}
          value={String(player.speed)}
          onValueChange={(value) => {
            if (value) player.changeSpeed(Number(value))
          }}
        >
          <SelectTrigger aria-label={t("recording.speed")}>
            <span className="text-muted-foreground">
              {t("recording.speed")}
            </span>
            <SelectValue className="tabular-nums" />
          </SelectTrigger>
          <SelectContent>
            {speeds.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                className="tabular-nums"
              >
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {player.pip.supported && (
          <Button
            variant="outline"
            size="icon"
            aria-label={t("recording.pictureInPicture")}
            title={t("recording.pictureInPicture")}
            aria-pressed={player.pip.active}
            disabled={!player.ready}
            onClick={player.pip.toggle}
          >
            <PictureInPicture2 />
          </Button>
        )}
        <p
          role="status"
          className="flex items-center gap-2 text-xs text-muted-foreground"
        >
          {loading && (
            <>
              <Spinner role="presentation" aria-hidden />
              {t("recording.loading")}
            </>
          )}
        </p>
      </div>
      <p className="hidden text-xs text-pretty text-muted-foreground pointer-fine:block">
        {t("recording.shortcuts", { seconds: SKIP })}
      </p>
    </div>
  )
}
