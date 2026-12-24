const KEY = "last_activity"

export function markActivity() {
  try {
    localStorage.setItem(KEY, String(Date.now()))
  } catch {
    /* empty */
  }
}

/** Time since anyone used the panel in any tab, or 0 when nothing is stored. */
export function idleFor() {
  try {
    const last = Number(localStorage.getItem(KEY))
    return last ? Date.now() - last : 0
  } catch {
    return 0
  }
}
