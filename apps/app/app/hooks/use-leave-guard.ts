import { useRef } from "react"
import { useBlocker } from "react-router"

import { useUnloadWarning } from "./use-unload-warning"

export function useLeaveGuard(dirty: boolean) {
  const released = useRef(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !released.current &&
      currentLocation.pathname !== nextLocation.pathname
  )

  useUnloadWarning(dirty)

  return {
    blocker,
    release: () => {
      released.current = true
    },
  }
}
