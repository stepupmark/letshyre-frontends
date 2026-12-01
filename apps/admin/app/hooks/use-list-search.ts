import { useLocation } from "react-router"

// a list passes its filters along with the link, so going back restores them
export function useListSearch() {
  const state = useLocation().state as { listSearch?: string } | null
  return state?.listSearch ?? ""
}
