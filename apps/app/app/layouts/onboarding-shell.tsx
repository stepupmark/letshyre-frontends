import { useTranslation } from "@workspace/i18n/react"
import { Button } from "@workspace/ui/components/button"
import { Outlet } from "react-router"

import { BareHeader } from "@/components/bare-header"
import { SessionGate } from "@/features/auth"
import { useSignOut } from "@/features/shell"

export function OnboardingShell() {
  const { t } = useTranslation("shell")
  const { leaving, signOut } = useSignOut()

  return (
    <SessionGate>
      <div className="flex min-h-svh flex-col">
        <BareHeader>
          <Button
            variant="ghost"
            size="sm"
            disabled={leaving}
            onClick={() => void signOut()}
          >
            {leaving ? t("user.signingOut") : t("user.signOut")}
          </Button>
        </BareHeader>
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-(--gutter) py-8 outline-none [--gutter:--spacing(4)] sm:py-12 sm:[--gutter:--spacing(6)]"
        >
          <Outlet />
        </main>
      </div>
    </SessionGate>
  )
}
