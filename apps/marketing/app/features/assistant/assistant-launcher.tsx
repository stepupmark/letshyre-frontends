import { useTranslation } from "@workspace/i18n/react"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { Sheet, SheetContent, SheetTitle } from "@workspace/ui/components/sheet"
import { Spinner } from "@workspace/ui/components/spinner"
import { XIcon } from "lucide-react"
import { lazy, Suspense, useState, type ComponentProps } from "react"

import { LoadBoundary, LoadFailed } from "@/components/load-boundary"
import { useConsentPending } from "@/hooks/use-consent-pending"

import { LauncherFace } from "./components/launcher-face"
import { LauncherGreeting } from "./components/launcher-greeting"
import { PanelHeader, type PanelTitle } from "./components/panel-header"
import { useLauncher } from "./hooks/use-launcher"
import { useTucked } from "./hooks/use-tucked"

const AssistantPanel = lazy(() =>
  import("./components/assistant-panel").then((m) => ({
    default: m.AssistantPanel,
  }))
)

type OpenChange = NonNullable<ComponentProps<typeof Popover>["onOpenChange"]>

export function AssistantLauncher() {
  const { t } = useTranslation("home")
  const [open, setOpen] = useState(false)
  const [phone, setPhone] = useState(false)
  const [offline, setOffline] = useState(false)
  const launcher = useLauncher()
  const consentPending = useConsentPending()
  const tucked = useTucked()

  const show = () => {
    launcher.opened()
    // Avoid caching a rejected module import while offline.
    setOffline(!navigator.onLine)
    // the popover can't fill a phone screen: its positioner traps fixed children
    setPhone(!matchMedia("(min-width: 48rem)").matches)
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
  }

  const changeOpen: OpenChange = (next, { reason }) => {
    if (next) show()
    // reading or clicking the page keeps the chat open; Escape, the X and the launcher close it
    else if (reason !== "outside-press" && reason !== "focus-out") close()
  }

  const panel = (Title: PanelTitle) => {
    const header = <PanelHeader Title={Title} onClose={close} />
    const failed = (
      <>
        {header}
        <LoadFailed onRetry={offline ? retry : undefined} />
      </>
    )
    function retry() {
      setOffline(false)
    }
    if (offline) return failed
    return (
      <LoadBoundary fallback={failed}>
        <Suspense
          fallback={
            <>
              {header}
              <div className="flex flex-1 items-center justify-center">
                <Spinner />
              </div>
            </>
          }
        >
          <AssistantPanel Title={Title} onClose={close} />
        </Suspense>
      </LoadBoundary>
    )
  }

  if (consentPending) return null

  return (
    <>
      <Popover open={open && !phone} onOpenChange={changeOpen} modal={false}>
        <div
          data-tucked={tucked && !open ? "" : undefined}
          className="max-lg:with-cta-bar:bottom-[max(0.75rem,env(safe-area-inset-bottom))] fixed inset-e-4 bottom-4 z-40 flex flex-col items-end gap-2 transition duration-200 motion-reduce:transition-none max-sm:data-tucked:not-focus-within:pointer-events-none max-sm:data-tucked:not-focus-within:translate-y-24 max-sm:data-tucked:not-focus-within:opacity-0 sm:inset-e-6 sm:bottom-6 sm:flex-row print:hidden"
        >
          {launcher.greeting && !open && (
            <LauncherGreeting
              onOpen={show}
              onDismiss={launcher.dismissGreeting}
            />
          )}
          <PopoverTrigger
            render={
              <button
                type="button"
                className="launcher group max-lg:with-cta-bar:size-11 relative grid size-14 shrink-0 place-items-center rounded-full transition-transform duration-200 outline-none hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 motion-reduce:transition-none sm:size-16"
              />
            }
            aria-label={open ? t("chatbot.close") : t("chatbot.launcherAria")}
          >
            {open ? (
              <span className="grid size-full animate-in place-items-center rounded-full bg-primary text-primary-foreground duration-200 zoom-in-75 fade-in motion-reduce:animate-none">
                <XIcon aria-hidden className="size-6" />
              </span>
            ) : (
              <LauncherFace quiet={launcher.quiet} />
            )}
          </PopoverTrigger>
        </div>
        <PopoverContent
          side="top"
          align="end"
          sideOffset={12}
          className="h-[min(40rem,calc(100dvh-8rem))] w-md gap-0 overflow-hidden rounded-2xl border p-0 shadow-none ring-0 motion-reduce:animate-none"
        >
          {panel(PopoverTitle)}
        </PopoverContent>
      </Popover>
      <Sheet
        open={open && phone}
        onOpenChange={(next) => {
          if (!next) close()
        }}
      >
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="gap-0 p-0 data-[side=bottom]:h-dvh data-[side=bottom]:border-t-0"
        >
          {panel(SheetTitle)}
        </SheetContent>
      </Sheet>
    </>
  )
}
