// @vitest-environment jsdom
import { render, waitFor } from "@testing-library/react"
import {
  createMemoryRouter,
  RouterProvider,
  useSearchParams,
} from "react-router"
import { expect, it } from "vitest"

import { usePageInRange } from "./use-page-in-range"

function List() {
  const [search, setSearch] = useSearchParams()
  const page = Number(search.get("page"))
  usePageInRange(page, 2, page > 2, (change, replace) => {
    setSearch({ page: String(change.page) }, { replace })
  })
  return null
}

it("moves back from an empty page without trapping the Back button", async () => {
  const router = createMemoryRouter(
    [
      { path: "/start", element: null },
      { path: "/list", element: <List /> },
    ],
    { initialEntries: ["/start", "/list?page=5"] }
  )
  render(<RouterProvider router={router} />)
  await waitFor(() => {
    expect(router.state.location.search).toBe("?page=2")
  })
  await router.navigate(-1)
  expect(router.state.location.pathname).toBe("/start")
})
