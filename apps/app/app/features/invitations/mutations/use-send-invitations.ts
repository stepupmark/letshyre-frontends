import { useMutation } from "@tanstack/react-query"

import type { Recipient } from "../lib/recipients"
import { sendInvitations } from "../services/templates.service"

export const useSendInvitations = () =>
  useMutation({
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
  })
