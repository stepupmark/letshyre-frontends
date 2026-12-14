export type SendingState = "waiting" | "sending" | "sent"

/** Which parts of one upload have gone, from their sizes in sending order. */
export function sendingStates(
  sizes: readonly number[],
  progress: number
): SendingState[] {
  const total = sizes.reduce((sum, size) => sum + size, 0)
  const gone = progress * total
  let start = 0
  return sizes.map((size) => {
    const from = start
    start += size
    if (progress >= 1 || gone > start) return "sent"
    return gone >= from ? "sending" : "waiting"
  })
}
