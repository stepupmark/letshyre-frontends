import type { Config } from "@react-router/dev/config"

export default {
  ssr: false,
  subResourceIntegrity: true,
  // splitting adds a chunk per route's guard, and each one grows the manifest every page loads
  splitRouteModules: false,
} satisfies Config
