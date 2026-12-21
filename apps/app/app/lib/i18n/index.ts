import {
  addMessages,
  configureI18n,
  createCatalogLoader,
  dirFor,
  writeLocaleCookie,
  type Locale,
} from "@workspace/i18n"
import type { MiddlewareFunction } from "react-router"
import catalogs from "virtual:app-catalogs"

import { env } from "../env"
import { initialLocale } from "./resolve"

declare const __APP_LOCALES__: Locale[]

if (import.meta.env.DEV && env.VITE_PSEUDO_LOCALE)
  configureI18n({ pseudo: true })

export const APP_LOCALES = __APP_LOCALES__

export const locale: Locale =
  typeof document === "undefined"
    ? "en"
    : initialLocale(APP_LOCALES, env.VITE_COOKIE_DOMAIN)

if (typeof document !== "undefined") {
  document.documentElement.lang = locale
  document.documentElement.dir = dirFor(locale)
}

const load = createCatalogLoader(catalogs)

export const namespaces =
  (ns: readonly string[]): MiddlewareFunction<Response> =>
  async (_args, next) => {
    addMessages(await load(locale, ns))
    return next()
  }

export function changeLocale(next: Locale) {
  writeLocaleCookie(next, { domain: env.VITE_COOKIE_DOMAIN })
  window.location.reload()
}
