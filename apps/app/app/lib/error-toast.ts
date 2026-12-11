import { toast, type ExternalToast } from "sonner"

// errors wait to be read and closed instead of vanishing after a few seconds
export function errorToast(message: string, options?: ExternalToast) {
  toast.error(message, { duration: Infinity, closeButton: true, ...options })
}
