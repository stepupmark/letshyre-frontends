import { errorKey } from "@workspace/api"

export type UnlockProblem =
  "noCredits" | "alreadyUnlocked" | "network" | "other"

const KEYS: Record<string, UnlockProblem> = {
  "errors.network": "network",
  noCredits: "noCredits",
  alreadyUnlocked: "alreadyUnlocked",
}

/** Why an unlock was refused, read from the backend's wording. */
export function unlockProblem(error: unknown): UnlockProblem {
  const key = errorKey(error, {
    // "already" first: an already-unlocked reply can say no credits were spent
    heuristics: [
      {
        test: (message) => message.includes("already"),
        key: "alreadyUnlocked",
      },
      {
        test: (message) => /\b(credit|credits|balance)\b/.test(message),
        key: "noCredits",
      },
    ],
    fallback: "other",
  })
  return KEYS[key] ?? "other"
}
