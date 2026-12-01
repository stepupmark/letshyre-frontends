import { useQuery } from "@tanstack/react-query"
import { Button } from "@workspace/ui/components/button"

import { FilterSelect } from "@/components/filter-select"

import { candidatesQueries } from "../queries/candidates.queries"

export function IndustryFilter({
  value,
  onChange,
}: {
  value: string | null
  onChange: (value: string | null) => void
}) {
  const industries = useQuery(candidatesQueries.industries())

  if (industries.isError)
    return (
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        Couldn&apos;t load industries.
        <Button
          variant="outline"
          size="sm"
          onClick={() => void industries.refetch()}
        >
          Try again
        </Button>
      </div>
    )

  return (
    <FilterSelect
      label="Industry"
      allLabel={industries.isPending ? "Loading…" : "All industries"}
      value={value}
      options={industries.data ?? []}
      onChange={onChange}
      className="w-full"
    />
  )
}
