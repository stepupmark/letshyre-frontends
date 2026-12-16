import { useTranslation } from "@workspace/i18n/react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@workspace/ui/components/alert"
import { InfoIcon } from "lucide-react"
import type { ReactNode } from "react"

export function PostNote({ children }: { children: ReactNode }) {
  const { t } = useTranslation("blog")
  return (
    <Alert role="note" className="p-4 print:break-inside-avoid">
      <InfoIcon aria-hidden />
      <AlertTitle>{t("post.note.title")}</AlertTitle>
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  )
}
