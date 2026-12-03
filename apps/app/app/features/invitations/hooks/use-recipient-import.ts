import { useTranslation } from "@workspace/i18n/react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { checkFile } from "@/lib/file-rules"

import { importOutcome, type ImportCounts } from "../lib/import-outcome"
import { RECIPIENT_FILE } from "../lib/limits"
import { readRecipientFile, ReaderUnavailable } from "../lib/recipient-file"
import { parseRecipients } from "../lib/recipients"

const TOAST = "recipient-import"
const PLACEMENT = {
  id: TOAST,
  position: "top-center",
  richColors: true,
} as const
// quick reads finish before a loading toast would only flicker
const LOADING_DELAY = 300

type OnParsed = (parsed: ReturnType<typeof parseRecipients>) => ImportCounts

export function useRecipientImport() {
  const { t } = useTranslation("invitations")
  const [error, setError] = useState<string>()
  const [importing, setImporting] = useState(false)
  const latest = useRef(0)

  useEffect(
    () => () => {
      latest.current = -1
      toast.dismiss(TOAST)
    },
    []
  )

  const summary = (counts: ImportCounts) =>
    [
      counts.duplicates > 0 &&
        t("send.reportRepeat", { count: counts.duplicates }),
      counts.invalid > 0 && t("send.reportUnread", { count: counts.invalid }),
      counts.overflow > 0 &&
        t("send.reportOverflow", { count: counts.overflow }),
    ]
      .filter(Boolean)
      .join(" · ") || undefined

  const announce = (counts: ImportCounts, name: string, more: boolean) => {
    const description =
      [more && t("send.oneFileOnly"), summary(counts)]
        .filter(Boolean)
        .join(" · ") || undefined
    const options = { ...PLACEMENT, description }
    const total = counts.added + counts.duplicates + counts.overflow
    switch (importOutcome(counts)) {
      case "all":
        toast.success(
          t("send.imported", { count: counts.added, name }),
          options
        )
        break
      case "some":
        toast.warning(
          t("send.importedSome", { count: counts.added, total, name }),
          options
        )
        break
      case "noneNew":
        toast.info(t("send.importedNone", { name }), options)
        break
      case "full":
        toast.warning(t("send.importFull", { name }), options)
    }
  }

  const importFile = async (
    picked: File | undefined,
    onParsed: OnParsed,
    more = false
  ) => {
    if (!picked || importing) return
    setError(undefined)
    const problem = checkFile(picked, RECIPIENT_FILE)
    if (problem) {
      setError(
        problem.kind === "tooLarge"
          ? t("send.fileTooLarge")
          : t("send.fileWrongType")
      )
      return
    }
    if (picked.size === 0) {
      setError(t("send.fileEmpty", { name: picked.name }))
      return
    }

    const run = ++latest.current
    setImporting(true)
    const loading = setTimeout(() => {
      toast.loading(t("send.importing"), PLACEMENT)
    }, LOADING_DELAY)
    try {
      const parsed = parseRecipients(await readRecipientFile(picked))
      if (run !== latest.current) return
      if (parsed.found.length === 0) {
        toast.dismiss(TOAST)
        setError(t("send.fileNoEmails", { name: picked.name }))
        return
      }
      announce(onParsed(parsed), picked.name, more)
    } catch (failure) {
      if (run !== latest.current) return
      toast.dismiss(TOAST)
      setError(
        failure instanceof ReaderUnavailable
          ? t("failure.network")
          : t("send.fileUnreadable")
      )
    } finally {
      clearTimeout(loading)
      if (run === latest.current) setImporting(false)
    }
  }

  return {
    error,
    clearError: () => {
      setError(undefined)
    },
    importing,
    importFile,
  }
}
