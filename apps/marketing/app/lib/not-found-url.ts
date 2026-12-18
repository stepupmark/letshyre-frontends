// One prerendered 404 answers every missing URL. The router is shown /404 so the page's data
// matches, then the reader's address goes back once it runs.
let requested: string | null = null

export function hydrateAsNotFound() {
  if (
    location.pathname === "/404" ||
    !document.querySelector('meta[name="lh-status"][content="404"]')
  )
    return
  requested = location.pathname + location.search + location.hash
  history.replaceState(history.state, "", "/404")
}

export function restoreRequestedUrl() {
  if (requested === null) return
  history.replaceState(history.state, "", requested)
  requested = null
}
