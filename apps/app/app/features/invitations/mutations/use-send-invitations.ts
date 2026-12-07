import { useMutation, useQueryClient } from "@tanstack/react-query"

import type { Recipient } from "../lib/recipients"
import { SEND_LOGS_KEY } from "../queries/templates.queries"
import { sendInvitations } from "../services/templates.service"

export const useSendInvitations = () => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({
      templateId,
      recipients,
      jobRole,
    }: {
      templateId: string
      recipients: Recipient[]
      jobRole: string
    }) =>
      sendInvitations(templateId, {
        recipients: recipients.map(({ email, name }) => ({ email, name })),
        job_role: jobRole,
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: SEND_LOGS_KEY }),
  })
}
