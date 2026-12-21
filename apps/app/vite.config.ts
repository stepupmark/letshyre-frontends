import { readdirSync } from "node:fs"
import { join } from "node:path"
import { reactRouter } from "@react-router/dev/vite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig, loadEnv, type Plugin, type ProxyOptions } from "vite"

import { parseEnv } from "./app/lib/env.schema.ts"
import { appLocales } from "./scripts/locales.ts"

const LOCALES_DIR = join(import.meta.dirname, "app/locales")

// like import.meta.glob over the locales, but only the ones that ship, so
// unreviewed catalogs stay out of the build; each locale's loaders sit in their
// own chunk, so the initial bundle carries one import per locale, not per file
function catalogs({
  shipped: locales,
  reviewed,
}: ReturnType<typeof appLocales>): Plugin {
  const id = "virtual:app-catalogs"
  const filesOf = (locale: string) =>
    readdirSync(join(LOCALES_DIR, locale)).filter((file) =>
      file.endsWith(".json")
    )
  const localeModule = (locale: string) => {
    const entries = filesOf(locale).map((file) => {
      const path = join(LOCALES_DIR, locale, file).replaceAll("\\", "/")
      return `"${file}": () => import(${JSON.stringify(path)}).then((m) => m.default)`
    })
    return `export default {${entries.join(",")}}`
  }
  return {
    name: "app-catalogs",
    generateBundle(_, bundle) {
      if (
        process.env.I18N_PREVIEW === "1" ||
        this.environment.name !== "client"
      )
        return
      const prefix = LOCALES_DIR.replaceAll("\\", "/") + "/"
      const bundled = new Set<string>()
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== "chunk") continue
        for (const id of chunk.moduleIds) {
          if (id.startsWith(prefix) && id.endsWith(".json"))
            bundled.add(id.slice(prefix.length, id.lastIndexOf("/")))
        }
      }
      for (const lang of bundled)
        if (!reviewed.includes(lang))
          this.error("Unreviewed catalog bundled: " + lang)
      for (const lang of reviewed)
        if (!bundled.has(lang)) this.error("Missing reviewed catalog: " + lang)
    },
    resolveId: (source) =>
      source === id || source.startsWith(`${id}/`) ? `\0${source}` : undefined,
    load(resolved) {
      if (resolved.startsWith(`\0${id}/`)) {
        const locale = resolved.slice(id.length + 2)
        return locales.includes(locale) ? localeModule(locale) : undefined
      }
      if (resolved !== `\0${id}`) return
      const loaders = locales.map(
        (locale) => `"${locale}": () => import("${id}/${locale}")`
      )
      const files = locales.map(
        (locale) => `"${locale}": ${JSON.stringify(filesOf(locale))}`
      )
      return `const loaders = {${loaders.join(",")}}
const files = {${files.join(",")}}
const map = {}
for (const locale in loaders)
  for (const file of files[locale])
    map[locale + "/" + file] = () => loaders[locale]().then((m) => m.default[file]())
export default map`
    },
  }
}

// the API's cookies only reach localhost when its calls go through the dev server
function devProxy(mode: string): Record<string, ProxyOptions> | undefined {
  const target = loadEnv(mode, import.meta.dirname, "DEV_").DEV_API_TARGET
  if (!target) return undefined
  return {
    "/api": {
      target,
      changeOrigin: true,
      cookieDomainRewrite: "",
      rewrite: (path) => path.replace(/^\/api/, ""),
    },
  }
}

export default defineConfig(({ mode, command, isPreview }) => {
  parseEnv(loadEnv(mode, import.meta.dirname, "VITE_"))
  const dev = command === "serve" && !isPreview && mode === "development"
  const locales = appLocales(dev)

  return {
    resolve: { tsconfigPaths: true },
    plugins: [tailwindcss(), reactRouter(), catalogs(locales)],
    define: { __APP_LOCALES__: JSON.stringify(locales.shipped) },
    server: { port: 5175, proxy: devProxy(mode) },
    // "localhost" races ::1 and times out on Windows
    preview: { host: "127.0.0.1" },
  }
})
