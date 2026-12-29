import { Tabs, TabsContent } from "@workspace/ui/components/tabs"
import type { LucideIcon } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from "react"

import { LineTab, LineTabsList } from "@/components/line-tabs"

export interface BackgroundTab {
  key: string
  label: string
  icon: LucideIcon
  count?: number
  content: ReactNode
}

const reveal = (event: FocusEvent<HTMLElement> | MouseEvent<HTMLElement>) => {
  event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
}

export function BackgroundTabs({
  label,
  tabs,
}: {
  label: string
  tabs: BackgroundTab[]
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState({ before: false, after: false })

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth
      const at = Math.abs(el.scrollLeft)
      setMore({ before: at > 1, after: at < max - 1 })
    }
    measure()
    el.addEventListener("scroll", measure, { passive: true })
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => {
      el.removeEventListener("scroll", measure)
      observer.disconnect()
    }
  }, [])

  return (
    <Tabs
      defaultValue={tabs[0]?.key}
      className="settle min-w-0 gap-0 rounded-lg border bg-card delay-100"
    >
      <div
        ref={scroller}
        data-before={more.before}
        data-after={more.after}
        className="no-scrollbar overflow-x-auto overflow-y-hidden overscroll-x-contain border-b px-2 data-[after=true]:mask-r-from-90% data-[before=true]:mask-l-from-90% data-[after=true]:data-[before=true]:mask-x-from-90% sm:px-4 rtl:data-[after=true]:mask-r-from-100% rtl:data-[after=true]:mask-l-from-90% rtl:data-[before=true]:mask-r-from-90% rtl:data-[before=true]:mask-l-from-100%"
      >
        <LineTabsList aria-label={label} className="border-b-0">
          {tabs.map((tab) => (
            <LineTab
              key={tab.key}
              value={tab.key}
              count={tab.count === 0 ? undefined : tab.count}
              onClick={reveal}
              onFocus={reveal}
            >
              <tab.icon aria-hidden="true" />
              {tab.label}
            </LineTab>
          ))}
        </LineTabsList>
      </div>
      {tabs.map((tab) => (
        <TabsContent
          key={tab.key}
          value={tab.key}
          keepMounted
          className="p-4 data-hidden:hidden sm:p-6"
        >
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}
