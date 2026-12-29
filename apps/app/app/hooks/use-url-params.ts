import { startTransition, useLayoutEffect, useOptimistic, useRef } from "react"
import { useNavigate, useSearchParams } from "react-router"

/**
 * Search params that change at once. The URL follows a moment later and `useSearchParams` only sees
 * it then, so a second quick change there overwrites the first.
 */
export function useUrlParams() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [current, setCurrent] = useOptimistic(params)
  // two changes in one event run before the first one renders
  const latest = useRef(current)
  useLayoutEffect(() => {
    latest.current = current
  }, [current])

  const update = (
    edit: (prev: URLSearchParams) => URLSearchParams,
    { replace = false }: { replace?: boolean } = {}
  ) => {
    const next = edit(latest.current)
    latest.current = next
    startTransition(async () => {
      setCurrent(next)
      await navigate(`?${next.toString()}`, {
        preventScrollReset: true,
        replace,
      })
    })
  }

  return [current, update] as const
}
