import { existsSync, readFileSync } from "node:fs"
import { reactRouter } from "@react-router/dev/vite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig, loadEnv, type ProxyOptions } from "vite"

import { parseNginxMap } from "../../tooling/csp.ts"
import { parseEnv } from "./app/lib/env.schema.ts"

const CSP_MAP = new URL("build/csp.map", import.meta.url)

// preview enforces the policy postbuild wrote, so e2e catches anything it would block
const previewHeaders = (): Record<string, string> =>
  existsSync(CSP_MAP)
    ? {
        "Content-Security-Policy": parseNginxMap(readFileSync(CSP_MAP, "utf8"))
          .fallback,
      }
    : {}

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

export default defineConfig(({ command, mode }) => {
  parseEnv(loadEnv(mode, import.meta.dirname, "VITE_"), {
    production: command === "build" && mode === "production",
  })

  return {
    resolve: { tsconfigPaths: true },
    plugins: [tailwindcss(), reactRouter()],
    server: { port: 5176, proxy: devProxy(mode) },
    // "localhost" races ::1 and times out on Windows
    preview: { host: "127.0.0.1", headers: previewHeaders() },
  }
})
