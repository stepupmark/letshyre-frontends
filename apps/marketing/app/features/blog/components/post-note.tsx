import { useTranslation } from "@workspace/i18n/react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"
import { InfoIcon } from "lucide-react"

export function PostNote() {
  const { t } = useTranslation("blog")
  return (
    <Alert role="note" className="p-4 print:break-inside-avoid">
      <InfoIcon aria-hidden />
      <AlertTitle>{t("post.note.title")}</AlertTitle>
      <AlertDescription>{t("post.note.body")}</AlertDescription>
    </Alert>
  )
}
