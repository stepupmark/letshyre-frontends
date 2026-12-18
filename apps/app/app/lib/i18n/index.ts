import {
  addMessages,
  configureI18n,
  createCatalogLoader,
  dirFor,
  isLocale,
  readLocaleCookie,
  writeLocaleCookie,
  type Locale,
} from "@workspace/i18n"
import type { MiddlewareFunction } from "react-router"
import catalogs from "virtual:app-catalogs"

import { env } from "../env"
import { resolveLocale } from "./resolve"

declare const __APP_LOCALES__: Locale[]

// the DEV check lets production builds drop the pseudo-locale code
if (import.meta.env.DEV && env.VITE_PSEUDO_LOCALE)
  configureI18n({ pseudo: true })

/** Locales whose every app namespace is translated; set at build time. */
export const APP_LOCALES = __APP_LOCALES__

// the marketing site's links carry ?lang; keep it as the choice and tidy the address
function takeLinkedLocale(): string | null {
  const url = new URL(window.location.href)
  const linked = url.searchParams.get("lang")
  if (linked === null) return null
  url.searchParams.delete("lang")
  window.history.replaceState(window.history.state, "", url)
  if (isLocale(linked)) rememberLocale(linked)
  return linked
}

export const locale: Locale =
  typeof document === "undefined"
    ? "en"
    : resolveLocale({
        linked: takeLinkedLocale(),
        saved: readLocaleCookie(document.cookie),
        languages: navigator.languages,
        ready: APP_LOCALES,
      })

// before the first render, so Arabic and Urdu never paint left to right first
if (typeof document !== "undefined") {
  document.documentElement.lang = locale
  document.documentElement.dir = dirFor(locale)
}

const load = createCatalogLoader(catalogs)

/** clientMiddleware that loads a route's namespaces before it renders. */
export const namespaces =
  (ns: readonly string[]): MiddlewareFunction<Response> =>
  async (_args, next) => {
    addMessages(await load(locale, ns))
    return next()
  }

/** Saves the choice for both apps. */
export function rememberLocale(next: Locale) {
  writeLocaleCookie(next, { domain: env.VITE_COOKIE_DOMAIN })
}

/** Saves the choice and reloads, so every loaded namespace switches. */
export function changeLocale(next: Locale) {
  rememberLocale(next)
  window.location.reload()
}
