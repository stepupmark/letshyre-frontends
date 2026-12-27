import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Component, useSyncExternalStore, type ReactNode } from "react"

export class LoadBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override render() {
    const { children, fallback = <LoadFailed /> } = this.props
    return this.state.failed ? fallback : children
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

function reload() {
  window.location.reload()
}

export function LoadFailed({ onRetry = reload }: { onRetry?: () => void }) {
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
      <Button variant="outline" size="sm" disabled={!online} onClick={onRetry}>
        {t("error.retry")}
      </Button>
    </div>
  )
}
