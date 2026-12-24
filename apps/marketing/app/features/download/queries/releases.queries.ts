import { HttpError } from "@workspace/api"
import { getLatestRelease } from "@workspace/api/public"
import { queryOptions, useQuery } from "@tanstack/react-query"

import { api } from "@/lib/api"

const windowsReleaseQuery = queryOptions({
  queryKey: ["desktop-release", "windows"],
  queryFn: async ({ signal }) => {
    try {
      return await getLatestRelease(api, "windows", { signal })
    } catch (error) {
      // the API answers 404 for a platform that has never had a build
      if (error instanceof HttpError && error.status === 404) return null
      throw error
    }
  },
})

/** `missing` only when the API says there's no build; a failed lookup leaves the installer link up. */
export function useWindowsRelease() {
  const { data, isSuccess } = useQuery(windowsReleaseQuery)
  return {
    release: data?.available ? data : null,
    missing: isSuccess && !data?.available,
  }
}
