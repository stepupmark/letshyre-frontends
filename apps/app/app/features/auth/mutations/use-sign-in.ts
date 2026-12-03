import type { Role } from "@workspace/auth"
import { useMutation } from "@tanstack/react-query"

import { startSession } from "@/lib/account-data"
import { api } from "@/lib/api"

export const useSignIn = ({
  role,
  onSignedIn,
  onFailed,
}: {
  role?: Role
  onSignedIn: () => void
  onFailed: () => void
}) =>
  useMutation({
    mutationFn: (values: { email: string; password: string }) =>
      // the API refuses a wrong role itself, so no session cookie is set for it
      role
        ? startSession(api, { ...values, role }, { roles: [role] })
        : startSession(api, values),
    onSuccess: onSignedIn,
    onError: onFailed,
  })
