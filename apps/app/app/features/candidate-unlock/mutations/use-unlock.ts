import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { creditsQuery } from "@/lib/credits"

import { unlockProblem } from "../lib/unlock-error"
import {
  interviewsQuery,
  UNLOCKED_KEY,
} from "../queries/candidate-unlock.queries"
import { unlockCandidate } from "../services/candidate-unlock.service"

/** Spends credits, then refreshes the balance and the interviews it unlocked. */
export function useUnlock(
  candidateId: string,
  {
    onUnlocked,
  }: {
    onUnlocked: (creditsLeft: number | undefined, count: number) => unknown
  }
) {
  const queryClient = useQueryClient()
  const credits = creditsQuery().queryKey
  const interviews = interviewsQuery(candidateId).queryKey
  const mutationKey = ["unlock-candidate", candidateId]
  const isPending = useIsMutating({ mutationKey }) > 0
  const mutation = useMutation({
    mutationKey,
    mutationFn: (ids: (string | number)[]) => unlockCandidate(candidateId, ids),
    onSuccess: async (_, ids) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: credits }),
        queryClient.invalidateQueries({ queryKey: interviews }),
        queryClient.invalidateQueries({ queryKey: UNLOCKED_KEY }),
      ])
      const left = queryClient.getQueryData(credits)?.available_credits
      await onUnlocked(left, ids.length)
    },
    onError: (error) => {
      void queryClient.invalidateQueries({ queryKey: credits })
      if (unlockProblem(error) === "alreadyUnlocked")
        void queryClient.invalidateQueries({ queryKey: interviews })
    },
  })

  return {
    isPending,
    error: mutation.error,
    unlock: (ids: (string | number)[]) => {
      // isPending only updates on the next render, too late for a double tap
      if (queryClient.isMutating({ mutationKey }) === 0) mutation.mutate(ids)
    },
  }
}
