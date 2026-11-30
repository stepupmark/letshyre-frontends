import { Logo } from "@workspace/blocks/logo"
import { MonitorSmartphone } from "lucide-react"

export function SmallScreenNotice() {
  return (
    <main className="flex min-h-svh flex-col gap-10 p-6 md:hidden">
      <Logo className="h-7 w-auto self-start" />
      <div className="space-y-3">
        <MonitorSmartphone
          className="size-6 text-muted-foreground"
          aria-hidden
        />
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
          Admin needs a larger screen
        </h1>
        <p className="text-sm text-pretty text-muted-foreground">
          Open LetsHyre Admin on a tablet or computer, at least 768 pixels wide.
          Widen this window if you&apos;re on one already.
        </p>
      </div>
    </main>
  )
}
