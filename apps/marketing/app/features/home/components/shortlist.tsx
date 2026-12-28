import { useTranslation } from "@workspace/i18n/react"
import { FolderClosedIcon, LockIcon } from "lucide-react"
import { useState } from "react"

const portraits = ["vyshnavi", "arjun", "meera"]

function MatchReason({ text }: { text: string }) {
  return text.split(/<hl>(.*?)<\/hl>/g).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <mark
        key={index}
        className="bg-transparent bg-linear-to-b from-transparent from-55% to-brand/15 to-55% font-semibold text-inherit"
      >
        {part}
      </mark>
    )
  )
}

export function Shortlist() {
  const { t } = useTranslation("home")
  const [selected, setSelected] = useState(0)
  const people = t("journey.cards.shortlist.people", { returnObjects: true })

  return (
    <div
      data-nosnippet
      className="@container mx-auto w-full max-w-lg wrap-anywhere text-foreground"
    >
      <figure className="shortlist-folder relative isolate pt-1 text-primary-foreground">
        <figcaption className="relative flex w-fit max-w-3/4 items-center gap-2 rounded-ss-2xl bg-brand-text ps-4 pe-3 pt-2.5 text-xs font-semibold @sm:text-sm">
          <FolderClosedIcon aria-hidden className="size-4 shrink-0" />
          {t("hero.shortlist")}
        </figcaption>
        <div className="rounded-e-2xl rounded-es-2xl bg-brand-text from-brand-text from-10% to-foreground/30 px-2 pb-2 sm:bg-linear-165 @sm:px-3 @sm:pb-3">
          <div className="flex items-center justify-between gap-2 px-2 py-4 max-md:pe-14 @sm:py-5">
            <h2 className="text-[clamp(1.0625rem,4.3cqw,1.5rem)] leading-tight font-semibold tracking-tight">
              {t("journey.cards.job.title")}
            </h2>
            <span
              aria-hidden
              dir="ltr"
              className="shrink-0 font-mono text-xs @max-[22rem]:hidden"
            >
              {String(selected + 1).padStart(2, "0")} /{" "}
              {String(people.length).padStart(2, "0")}
            </span>
          </div>
          <div
            role="group"
            aria-label={t("hero.shortlist")}
            className="grid grid-cols-3 gap-1"
          >
            {people.map(({ name, score }, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={selected === i}
                onClick={() => {
                  setSelected(i)
                }}
                className="flex min-h-12 cursor-pointer items-center justify-center gap-1 rounded-t-xl bg-background/5 px-1 py-2 text-[0.8125rem] leading-tight font-semibold hover:bg-background/10 focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-current aria-pressed:bg-background aria-pressed:text-brand-text @max-[23rem]:flex-col @sm:gap-2 @sm:text-sm"
              >
                {name.split(" ")[0]}{" "}
                <bdi dir="ltr" className="text-xs font-medium tabular-nums">
                  {score}%
                </bdi>
              </button>
            ))}
          </div>
          <div className="rounded-b-xl bg-background px-[4.7cqw] text-foreground">
            <div aria-live="polite" aria-atomic="true" className="grid">
              {people.map(({ name, role, score, reason }, i) => (
                <div
                  key={name}
                  aria-hidden={selected !== i}
                  className="shortlist-profile col-start-1 row-start-1 aria-hidden:invisible"
                >
                  <div className="grid grid-cols-[37%_1fr] items-center gap-[5%] border-b border-brand/20 pt-3 @sm:grid-cols-[41%_1fr]">
                    <img
                      src={`/images/home/${portraits[i]}.svg`}
                      width="200"
                      height="225"
                      alt=""
                      fetchPriority={i === 0 ? "auto" : "low"}
                      className="w-full self-end"
                    />
                    <div className="min-w-0 pt-3 pb-5">
                      <h3 className="text-[clamp(1.25rem,5.2cqw,1.875rem)] leading-tight font-semibold tracking-tight">
                        {name}
                      </h3>
                      <p className="mt-1 text-sm text-balance text-muted-foreground">
                        {role}
                      </p>
                      <div className="ms-2 mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-semibold text-brand-text @sm:mt-6 @sm:text-sm">
                        <bdi
                          dir="ltr"
                          className="relative text-[clamp(1.875rem,8cqw,3rem)] leading-none tracking-tighter tabular-nums"
                        >
                          {score}%
                          <svg
                            aria-hidden
                            viewBox="0 0 140 80"
                            preserveAspectRatio="none"
                            className="absolute inset-s-[-17%] top-[-24%] h-[151%] w-[138%] -rotate-7 overflow-visible"
                          >
                            <path
                              pathLength="1"
                              d="M113 10C73 -3 8 8 4 38C-2 72 69 81 110 68C151 55 144 14 87 8C61 5 29 12 16 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.6"
                              strokeLinecap="round"
                            />
                          </svg>
                        </bdi>
                        {t("hero.match")}
                      </div>
                    </div>
                  </div>
                  <div className="py-4 @sm:py-5">
                    <strong className="text-sm text-brand-text">
                      {t("hero.why")}
                    </strong>
                    <p className="mt-1 text-[clamp(0.9375rem,3.2cqw,1.0625rem)] leading-relaxed text-pretty">
                      <MatchReason text={reason} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <p className="flex items-center gap-2 border-t border-dashed border-brand/20 py-4 text-[0.8125rem] text-muted-foreground">
              <LockIcon aria-hidden className="size-4 shrink-0" />
              {t("hero.locked")}
            </p>
          </div>
        </div>
      </figure>
    </div>
  )
}
