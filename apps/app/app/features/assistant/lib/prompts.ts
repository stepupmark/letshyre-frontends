export type Side = "employer" | "candidate"

export type Prompt =
  | "firstJob"
  | "readScorecard"
  | "credits"
  | "betterJob"
  | "pauseJob"
  | "matchScore"
  | "unlockCost"
  | "shareScorecard"
  | "gstInvoice"
  | "findFit"
  | "howInterview"
  | "afterApply"
  | "shortlist"
  | "ownScore"
  | "retake"
  | "standOut"
  | "whoSees"
  | "needForInterview"
  | "connectionDrops"

export type Topic =
  "jobs" | "candidates" | "billing" | "applying" | "interview" | "profile"

export const TOPICS: Record<Side, [Topic, Prompt[]][]> = {
  employer: [
    ["jobs", ["firstJob", "betterJob", "pauseJob"]],
    [
      "candidates",
      ["matchScore", "readScorecard", "unlockCost", "shareScorecard"],
    ],
    ["billing", ["credits", "gstInvoice"]],
  ],
  candidate: [
    ["applying", ["findFit", "afterApply", "shortlist"]],
    [
      "interview",
      ["howInterview", "needForInterview", "connectionDrops", "retake"],
    ],
    ["profile", ["standOut", "whoSees", "ownScore"]],
  ],
}

/** Unasked questions from the topic of the last one, then from the rest. */
export function nextPrompts(
  side: Side,
  last: Prompt | undefined,
  asked: Set<Prompt>
) {
  const topics = TOPICS[side]
  const home = topics.find(([, prompts]) => last && prompts.includes(last))
  const order = home ? [home, ...topics.filter((t) => t !== home)] : topics
  return order
    .flatMap(([, prompts]) => prompts)
    .filter((prompt) => !asked.has(prompt))
    .slice(0, 2)
}
