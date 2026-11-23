import { Progress } from "@workspace/ui/components/progress"

// read out at halfway marks, not every percent
export function SubmitProgress({
  progress,
  label,
}: {
  progress: number
  label: (percent: number) => string
}) {
  const percent = Math.round(progress * 100)
  return (
    <div className="flex flex-col gap-2">
      <p
        aria-hidden="true"
        className="text-sm text-muted-foreground tabular-nums"
      >
        {label(percent)}
      </p>
      <Progress value={percent} aria-hidden="true" />
      <p role="status" className="sr-only">
        {label(Math.floor(progress * 2) * 50)}
      </p>
    </div>
  )
}
