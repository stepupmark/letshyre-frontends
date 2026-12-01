import { StatusBadge, type StatusTone } from "@/components/status-badge"

const statusTone: Record<string, StatusTone> = {
  open: "success",
  paused: "warning",
  closed: "neutral",
}

export function EmploymentType({ value }: { value: string }) {
  return <span className="capitalize">{value.replace(/_/g, " ")}</span>
}

export function JobStatusBadge({
  status,
}: {
  status: string | null | undefined
}) {
  if (!status) return <span className="text-muted-foreground">—</span>
  return (
    <StatusBadge tone={statusTone[status.toLowerCase()] ?? "neutral"}>
      {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
    </StatusBadge>
  )
}
