import { useSession } from "@workspace/auth/react"
import { useState } from "react"

import { deviceStore } from "@/lib/storage"

/** Kept per account and past sign-out, so a hidden checklist stays hidden. */
export function useSetupHidden() {
  const session = useSession()
  const user = session.status === "signed-in" ? session.user : null
  const owner = user?.id ?? user?.email
  const account =
    typeof owner === "string" || typeof owner === "number" ? String(owner) : ""
  const store = deviceStore(`setup-checklist:v2:hidden:${account}`)
  const [hidden, setHidden] = useState(() => store.read() === "1")
  return {
    hidden,
    hide: () => {
      setHidden(true)
      store.write("1")
    },
  }
}
