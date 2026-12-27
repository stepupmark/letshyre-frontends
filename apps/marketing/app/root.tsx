import schibstedLatin from "@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2?url"
import { QueryClientProvider } from "@tanstack/react-query"
import { useRouteFocus } from "@workspace/blocks/route-focus"
import { ThemeProvider } from "@workspace/blocks/theme-provider"
import { dirFor, toLocale } from "@workspace/i18n"
import { I18nProvider } from "@workspace/i18n/react"
import { useState } from "react"
import {
  Links,
  type Location,
  Meta,
  Outlet,
  Scripts,
  isRouteErrorResponse,
  ScrollRestoration,
  useParams,
} from "react-router"

import type { Route } from "./+types/root"
import { RouteError } from "./layouts/route-error"
import { NotFoundPage } from "./layouts/not-found-page"
import { createQueryClient } from "./lib/query-client"
import common from "./locales/en/common.json"
import stylesheet from "./styles/app.css?url"

export const links: Route.LinksFunction = () => [
  { rel: "preload", href: stylesheet, as: "style" },
  { rel: "stylesheet", href: stylesheet },
  {
    rel: "preload",
    href: schibstedLatin,
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  },
  { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
  // a 192 px icon is enough for tabs and search results; favicon.png is 512 px and 52 kB
  { rel: "icon", href: "/icon-192.png", type: "image/png", sizes: "192x192" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  { rel: "manifest", href: "/site.webmanifest" },
]

function scrollKey({ key, pathname, hash }: Location) {
  // Native anchor jumps share the router's default history key.
  return key === "default" && hash ? pathname + hash : key
}

export function Layout({ children }: { children: React.ReactNode }) {
  const lang = toLocale(useParams().lang)

  return (
    <html lang={lang} dir={dirFor(lang)} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-svh bg-background text-foreground antialiased">
        {children}
        <ScrollRestoration getKey={scrollKey} />
        <Scripts />
      </body>
    </html>
  )
}

function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(createQueryClient)

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </ThemeProvider>
  )
}

export default function App() {
  useRouteFocus()

  return (
    <Providers>
      <Outlet />
    </Providers>
  )
}

// outside every layout, e.g. a URL no route matches; English is always available
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error) && error.status === 404)
    return (
      <Providers>
        <NotFoundPage />
      </Providers>
    )

  return (
    <I18nProvider lang="en" messages={{ en: { common } }}>
      <main id="main">
        <RouteError error={error} />
      </main>
    </I18nProvider>
  )
}
