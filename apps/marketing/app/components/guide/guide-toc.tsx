import { ArrowUpIcon, ChevronDownIcon, ListIcon } from "lucide-react"
import { useEffect, useRef } from "react"

import { ReadProgress } from "@/components/read-progress"
import { useActiveSection } from "@/hooks/use-active-section"

interface TocItem {
  anchor: string
  label: string
}

export interface TocGroup {
  title?: string
  items: readonly TocItem[]
}

function TocLink({
  anchor,
  active,
  children,
  onNavigate,
}: {
  anchor: string
  active?: string
  children: string
  onNavigate?: () => void
}) {
  return (
    <a
      href={`#${anchor}`}
      onMouseDown={(event) => {
        // Keep WebKit from blurring the menu before a tap activates the link.
        if (onNavigate) event.preventDefault()
      }}
      onClick={onNavigate}
      aria-current={anchor === active ? "location" : undefined}
      className="block rounded-md px-2 py-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none aria-[current=location]:bg-brand/10 aria-[current=location]:font-medium aria-[current=location]:text-foreground"
    >
      {children}
    </a>
  )
}

function TocLinks({
  groups,
  active,
  onNavigate,
}: {
  groups: readonly TocGroup[]
  active?: string
  onNavigate?: () => void
}) {
  return (
    <ul className="flex flex-col gap-3 text-sm">
      {groups.map((group, i) => (
        <li key={group.title ?? i}>
          {group.title && (
            <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
              {group.title}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <li key={item.anchor}>
                <TocLink
                  anchor={item.anchor}
                  active={active}
                  onNavigate={onNavigate}
                >
                  {item.label}
                </TocLink>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}

function revealCurrentChapter(panel: HTMLDivElement | null) {
  if (!panel || panel.scrollHeight <= panel.clientHeight) return
  const link = panel.querySelector<HTMLElement>('[aria-current="location"]')
  if (!link) return
  const top = link.offsetTop - panel.scrollTop
  if (top < 0 || top + link.offsetHeight > panel.clientHeight) {
    panel.scrollTop = link.offsetTop - panel.clientHeight / 2
  }
}

export function ChapterToc({
  label,
  groups,
  backToTop,
}: {
  label: string
  groups: readonly TocGroup[]
  backToTop: string
}) {
  const items = groups.flatMap((group) => group.items)
  const active = useActiveSection(
    items.map((item) => item.anchor),
    // Allow for 5.5rem of page scroll padding and the 4rem chapter margin.
    10
  )
  const current = items.find((item) => item.anchor === active)
  const menu = useRef<HTMLDetailsElement>(null)
  const mobileList = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    revealCurrentChapter(list.current)
    if (menu.current?.open) revealCurrentChapter(mobileList.current)
  }, [active])

  function close() {
    if (menu.current) menu.current.open = false
  }

  useEffect(() => {
    const details = menu.current
    if (!details) return
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !details.open) return
      details.open = false
      details.querySelector("summary")?.focus({ preventScroll: true })
    }
    const leave = (event: FocusEvent) => {
      if (!(
        event.relatedTarget instanceof Node &&
        details.contains(event.relatedTarget)
      )) {
        details.open = false
      }
    }
    details.addEventListener("keydown", dismiss)
    details.addEventListener("focusout", leave)
    return () => {
      details.removeEventListener("keydown", dismiss)
      details.removeEventListener("focusout", leave)
    }
  }, [])

  return (
    <>
      <ReadProgress />
      <nav
        aria-label={label}
        className="@container sticky top-16 z-20 flex min-w-0 items-center self-start border-b bg-background lg:top-22 lg:block lg:border-0 print:hidden [&_a[aria-current]]:border-brand [&_a[aria-current]]:text-brand-text [&_li>a]:border-s-3 [&_li>a]:border-transparent [&_li>a]:font-medium"
      >
        <details
          ref={menu}
          className="group min-w-0 flex-1 lg:hidden"
          onToggle={(event) => {
            if (event.currentTarget.open)
              revealCurrentChapter(mobileList.current)
          }}
        >
          {/* The sticky bar sits 1.5rem above the page scroll padding. Keep focus from moving the chapter. */}
          <summary className="flex min-h-12 cursor-pointer -scroll-mt-6 list-none items-center gap-2 rounded-sm py-1 text-sm font-semibold focus-visible:ring-2 [&::-webkit-details-marker]:hidden">
            <ListIcon
              aria-hidden
              className="hidden size-5 @max-[14rem]:block"
            />
            <span className="min-w-0 wrap-anywhere @max-[14rem]:sr-only">
              {current && current !== items[0] ? current.label : label}
            </span>
            <ChevronDownIcon
              aria-hidden
              className="size-4 shrink-0 group-open:rotate-180"
            />
          </summary>
          <div
            ref={mobileList}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem-100%)] overflow-y-auto overscroll-contain rounded-b-xl border bg-background p-2 shadow-lg [&_a]:flex [&_a]:min-h-11 [&_a]:items-center"
          >
            <TocLinks groups={groups} active={active} onNavigate={close} />
          </div>
        </details>
        <p className="hidden px-2 text-sm font-semibold lg:block">{label}</p>
        <div
          ref={list}
          className="relative mt-3 hidden max-h-[calc(100dvh-11rem)] overflow-y-auto p-1 lg:block"
        >
          <TocLinks groups={groups} active={active} />
        </div>
        <a
          href="#main"
          aria-label={backToTop}
          className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm text-sm font-medium text-brand-text hover:underline focus-visible:ring-2 lg:mt-2 lg:px-2"
        >
          <ArrowUpIcon aria-hidden className="size-4" />
          <span className="max-lg:hidden">{backToTop}</span>
        </a>
      </nav>
    </>
  )
}
