import { useTranslation } from "@workspace/i18n/react"
import { Alert, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { History } from "lucide-react"

export function LeftoverNotice({
  count,
  onKeep,
  onClear,
}: {
  count: number
  onKeep: () => void
  onClear: () => void
}) {
  const { t } = useTranslation("invitations")
  return (
    <Alert className="max-w-6xl">
      <History />
      <AlertTitle className="flex flex-wrap items-center justify-between gap-3 font-normal">
        {t("send.leftover", { count })}
        <span className="flex gap-2">
          <Button size="sm" variant="outline" onClick={onKeep}>
            {t("send.leftoverKeep")}
          </Button>
          <Button size="sm" onClick={onClear}>
            {t("send.leftoverClear")}
          </Button>
        </span>
      </AlertTitle>
    </Alert>
  )
}
