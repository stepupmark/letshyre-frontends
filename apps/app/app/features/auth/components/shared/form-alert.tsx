import { ErrorAlert } from "@workspace/blocks/error-alert"
import { AlertDescription } from "@workspace/ui/components/alert"
import { CircleAlert } from "lucide-react"

export function FormAlert({ message }: { message: string }) {
  return (
    <ErrorAlert>
      <CircleAlert />
      <AlertDescription>{message}</AlertDescription>
    </ErrorAlert>
  )
}
