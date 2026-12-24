import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { expect, it, vi } from "vitest"

import { renderPage } from "../../test/render"
import { LoadBoundary } from "./load-boundary"

function Broken(): never {
  throw new Error("chunk")
}

function Part() {
  const [broken, setBroken] = useState(true)
  return (
    <LoadBoundary
      onRetry={() => {
        setBroken(false)
      }}
    >
      {broken ? <Broken /> : <p>Loaded</p>}
    </LoadBoundary>
  )
}

it("keeps the page up when a part fails, and loads it again on retry", async () => {
  vi.spyOn(console, "error").mockImplementation(() => undefined)
  renderPage(
    <>
      <h1>Article</h1>
      <Part />
    </>
  )

  expect(await screen.findByRole("alert")).toBeInTheDocument()
  expect(screen.getByRole("heading", { name: "Article" })).toBeInTheDocument()

  await userEvent.click(screen.getByRole("button", { name: "Try again" }))
  expect(await screen.findByText("Loaded")).toBeInTheDocument()
})
