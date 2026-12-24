// @vitest-environment jsdom
import { fireEvent, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { markActivity } from "@/lib/activity"

import { useIdleTimeout } from "./use-idle-timeout"

const LIMIT = 30 * 60_000

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
})
afterEach(() => {
  vi.useRealTimers()
})

it("ends a session left idle, whether the tab was closed or asleep", () => {
  markActivity()
  vi.setSystemTime(Date.now() + LIMIT)
  const reopened = vi.fn()
  renderHook(() => {
    useIdleTimeout(LIMIT, reopened)
  }).unmount()
  expect(reopened).toHaveBeenCalled()

  markActivity()
  const woken = vi.fn()
  renderHook(() => {
    useIdleTimeout(LIMIT, woken)
  })
  expect(woken).not.toHaveBeenCalled()
  // timers stop while a laptop sleeps, so the first click is what finds out
  vi.setSystemTime(Date.now() + LIMIT)
  fireEvent.pointerDown(window)
  expect(woken).toHaveBeenCalled()
})
