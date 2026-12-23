import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { I18nProvider } from "@workspace/i18n/react"
import { render } from "@testing-library/react"
import type { ReactNode } from "react"
import { createMemoryRouter, RouterProvider } from "react-router"

import common from "../app/locales/en/common.json"
import home from "../app/locales/en/home.json"
import pricing from "../app/locales/en/pricing.json"
import seo from "../app/locales/en/seo.json"
import { PAGES } from "../app/lib/pages"

// the header and footer link only to pages this route says are published
const SITE_ROUTE = "routes/_site"
const site = { published: Object.keys(PAGES) }

/** Renders inside the router, English copy, all pages published and a fresh query client. */
export function renderPage(ui: ReactNode, { path = "/en" } = {}) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const router = createMemoryRouter(
    [{ id: SITE_ROUTE, path: "*", loader: () => site, element: ui }],
    {
      initialEntries: [path],
      hydrationData: { loaderData: { [SITE_ROUTE]: site } },
    }
  )
  return render(
    <QueryClientProvider client={client}>
      <I18nProvider
        lang="en"
        messages={{
          en: { common, home: { chatbot: home.chatbot }, pricing, seo },
        }}
      >
        <RouterProvider router={router} />
      </I18nProvider>
    </QueryClientProvider>
  )
}
