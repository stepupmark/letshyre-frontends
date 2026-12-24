import { useMutation, useQueryClient } from "@tanstack/react-query"

import { channelsKeys } from "../queries/channels.queries"
import type { ChannelKey, ChannelSettings } from "../schemas/channels.schema"
import { channelsService } from "../services/channels.service"

export function useUpdateChannel() {
  const queryClient = useQueryClient()
  const queryKey = channelsKeys.settings()
  // one channel at a time, so two switches in flight can't undo each other
  const patch = (change: Partial<ChannelSettings>) => {
    queryClient.setQueryData<ChannelSettings>(
      queryKey,
      (settings) => settings && { ...settings, ...change }
    )
  }
  return useMutation({
    mutationFn: ({ key, enabled }: { key: ChannelKey; enabled: boolean }) =>
      channelsService.update({ [key]: enabled }),
    onMutate: async ({ key, enabled }) => {
      await queryClient.cancelQueries({ queryKey })
      patch({ [key]: enabled })
    },
    onError: (_error, { key, enabled }) => {
      patch({ [key]: !enabled })
    },
    onSuccess: (settings, { key }) => {
      patch({ [key]: settings[key], updated_at: settings.updated_at })
    },
    meta: { successMessage: "Channel updated" },
  })
}
