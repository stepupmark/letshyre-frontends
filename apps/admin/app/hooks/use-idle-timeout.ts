import { useEffect, useEffectEvent } from "react"

import { idleFor, markActivity } from "@/lib/activity"

const EVENTS = ["pointerdown", "keydown", "scroll", "visibilitychange"] as const

/** Calls onIdle after `timeoutMs` without activity in any open tab, time spent closed or asleep included. */
export function useIdleTimeout(timeoutMs: number, onIdle: () => void) {
  const idle = useEffectEvent(onIdle)

  useEffect(() => {
    let lastWrite = 0
    const onActivity = () => {
      const now = Date.now()
      if (now - lastWrite <= 5_000) return
      lastWrite = now
      if (idleFor() >= timeoutMs) idle()
      else markActivity()
    }
    onActivity()

    EVENTS.forEach((event) => {
      window.addEventListener(event, onActivity, { passive: true })
    })
    const timer = window.setInterval(() => {
      if (idleFor() >= timeoutMs) idle()
    }, 30_000)

    return () => {
      EVENTS.forEach((event) => {
        window.removeEventListener(event, onActivity)
      })
      window.clearInterval(timer)
    }
  }, [timeoutMs])
}
