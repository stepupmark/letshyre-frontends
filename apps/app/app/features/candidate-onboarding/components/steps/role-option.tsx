import { useTranslation } from "@workspace/i18n/react"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import { Plus } from "lucide-react"

// rem, uneven like real topic names, so loading doesn't look like a row of buttons
const PLACEHOLDERS = [4, 6, 5, 7, 3.5, 5.5]

/** What the AI interview for the chosen role asks about; without topics, their placeholders. */
export function Topics({ role, topics }: { role: string; topics?: string[] }) {
  const { t } = useTranslation("candidateOnboarding")

  return (
    <div
      aria-busy={!topics}
      className="flex flex-col gap-3 rounded-xl border bg-[radial-gradient(circle_at_100%_0%,var(--brand-muted),transparent_60%)] p-4"
    >
      <p className="text-sm font-medium text-pretty">
        {t("resume.roleSkills", { role })}
      </p>
      <ul className="flex flex-wrap gap-1.5">
        {topics
          ? topics.map((topic, i) => (
              <li
                key={topic}
                style={{ animationDelay: `${i * 50}ms` }}
                className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium motion-safe:animate-in motion-safe:fill-mode-both motion-safe:zoom-in-95 motion-safe:fade-in"
              >
                {topic}
              </li>
            ))
          : PLACEHOLDERS.map((width) => (
              <li key={width} aria-hidden="true">
                <Skeleton
                  style={{ width: `${width}rem` }}
                  className="h-6.5 rounded-full border motion-reduce:animate-none"
                />
              </li>
            ))}
      </ul>
    </div>
  )
}

export function RoleOption({
  label,
  tag,
  other = false,
  checked,
  focusable,
  onSelect,
}: {
  label: string
  tag?: string
  other?: boolean
  checked: boolean
  focusable: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      tabIndex={focusable ? 0 : -1}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-3 rounded-xl border px-4 py-3 text-start text-sm transition-[background-color,border-color,box-shadow] duration-200 outline-none hover:border-foreground/20 hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
        other && !checked && "border-dashed",
        checked &&
          "border-brand bg-brand-muted/50 font-medium hover:border-brand hover:bg-brand-muted/50"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded-full border transition-colors motion-reduce:transition-none",
          checked && "border-brand"
        )}
      >
        {checked && <span className="pop size-2 rounded-full bg-brand" />}
      </span>
      <span className="min-w-0 flex-1">{label}</span>
      {other ? (
        <Plus
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      ) : (
        tag && (
          <span className="shrink-0 rounded-full bg-brand-muted px-2 py-0.5 text-xs font-medium text-brand-text">
            {tag}
          </span>
        )
      )}
    </button>
  )
}
