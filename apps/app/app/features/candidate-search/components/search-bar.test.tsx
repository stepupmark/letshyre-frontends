// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { I18nProvider } from "@workspace/i18n/react"
import { afterEach, expect, it, vi } from "vitest"

import candidateSearch from "@/locales/en/candidateSearch.json"

import { SearchBar } from "./search-bar"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const bar = (value: string, onSearch: (search: string) => void) => (
  <I18nProvider lang="en" messages={{ en: { candidateSearch } }}>
    <SearchBar value={value} busy={false} onSearch={onSearch} />
  </I18nProvider>
)

it("keeps newer typing when an older search lands, and follows the back button", () => {
  vi.useFakeTimers()
  const onSearch = vi.fn()
  const { rerender } = render(bar("", onSearch))
  const box = screen.getByRole<HTMLInputElement>("searchbox")

  fireEvent.change(box, { target: { value: "rea" } })
  act(() => {
    vi.runAllTimers()
  })
  expect(onSearch).toHaveBeenLastCalledWith("rea")

  fireEvent.change(box, { target: { value: "react" } })
  rerender(bar("rea", onSearch))
  expect(box.value).toBe("react")

  rerender(bar("", onSearch))
  expect(box.value).toBe("")
})
