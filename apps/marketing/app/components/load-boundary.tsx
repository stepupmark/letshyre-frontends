import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Component, useSyncExternalStore, type ReactNode } from "react"

/** Keeps a part that loads late from taking the whole page down when it can't. */
export class LoadBoundary extends Component<
  { children: ReactNode; header?: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <>
        {this.props.header}
        <LoadFailed />
      </>
    )
  }
}

const onNetworkChange = (listener: () => void) => {
  window.addEventListener("online", listener)
  window.addEventListener("offline", listener)
  return () => {
    window.removeEventListener("online", listener)
    window.removeEventListener("offline", listener)
  }
}

function LoadFailed() {
  const { t } = useTranslation("common")
  const online = useSyncExternalStore(
    onNetworkChange,
    () => navigator.onLine,
    () => true
  )
  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-sm"
    >
      <p>{t("error.part")}</p>
      <Button
        variant="outline"
        size="sm"
        // offline, a reload would lose the page as well
        disabled={!online}
        onClick={() => {
          // Chromium keeps a failed import until the page reloads
          window.location.reload()
        }}
      >
        {t("error.retry")}
      </Button>
    </div>
  )
}
