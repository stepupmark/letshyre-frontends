import { dirFor } from "@workspace/i18n"
import { useLocale, useTranslation } from "@workspace/i18n/react"
import {
  clamp,
  useInView,
  useMotionValueEvent,
  useTransform,
} from "motion/react"
import * as m from "motion/react-m"
import { ArrowRightIcon } from "lucide-react"
import { lazy, type MouseEvent, Suspense, useId, useRef, useState } from "react"

import { LoadBoundary } from "@/components/load-boundary"
import { Photo } from "@/components/photo"
import { type PhotoName } from "@/lib/photos"
import { Container } from "@/components/section"
import { twoDigit } from "@/lib/two-digit"

import { pinScrollTop } from "../lib/pin"
import { useScene } from "./scene-context"
import { ScrollScene } from "./scroll-scene"

const JourneyCard = lazy(() => import("./journey-cards"))

const TRACK_START = 0.06
const TRACK_SPAN = 1 - 2 * TRACK_START

// Pause briefly on each step so a small scroll doesn't pull it out of view.
function trackAt(p: number) {
  const intervals = PHOTOS.length - 1
  const step = clamp(0, intervals, ((p - TRACK_START) * intervals) / TRACK_SPAN)
  const whole = Math.floor(step)
  return (whole + clamp(0, 1, (step - whole - 0.12) / 0.76)) / intervals
}

const PHOTOS: PhotoName[] = [
  "home/post-a-job",
  "home/shortlist",
  "home/review-interview",
  "home/reach-out",
]

export function Journey() {
  const titleId = useId()

  return (
    <ScrollScene aria-labelledby={titleId}>
      <JourneyStage titleId={titleId} />
    </ScrollScene>
  )
}

function JourneyStage({ titleId }: { titleId: string }) {
  const { t } = useTranslation("home")
  const { progress, still } = useScene()
  const track = useRef<HTMLDivElement>(null)
  // WebKit can skip lazy images on fast horizontal transitions.
  const near = useInView(track, { once: true, margin: "600px 0px" })
  const steps = t("journey.steps", { returnObjects: true })
  const sign = dirFor(useLocale()) === "rtl" ? -1 : 1
  const x = useTransform(progress, (p) => {
    const at = trackAt(p) * sign
    return `calc(${-at * 100}% + ${at * 100}vw)`
  })

  return (
    <div className="pin:py-5 flex h-full flex-col py-12">
      <Container>
        <h2
          id={titleId}
          className="pin:text-4xl text-3xl font-semibold tracking-tight text-balance wrap-anywhere sm:text-5xl"
        >
          <span className="mb-2 block text-sm font-semibold tracking-normal text-brand-text">
            {t("journey.eyebrow")}
          </span>{" "}
          {t("journey.title")}
        </h2>
        {still ? null : <Rail labels={steps.map((step) => step.title)} />}
      </Container>
      <div ref={track} className="pin:mt-4 mt-8 min-h-0 flex-1">
        <m.ol
          style={still ? undefined : { x }}
          className="unpin:mx-auto unpin:w-full unpin:max-w-6xl unpin:flex-col unpin:transform-none! unpin:px-4 unpin:sm:px-6 unpin:lg:px-8 pin:h-full pin:w-max pin:gap-[max(2rem,calc(50vw-34rem))] pin:px-[max(2rem,calc(50vw-34rem))] flex"
        >
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="unpin:reveal unpin:relative unpin:grid-cols-1 unpin:gap-4 unpin:ps-12 unpin:pb-10 unpin:last:pb-0 unpin:sm:grid-cols-2 unpin:sm:items-center unpin:sm:gap-8 pin:w-[min(68rem,calc(100vw-4rem))] pin:grid-cols-2 pin:grid-rows-[auto_minmax(0,1fr)] pin:gap-x-8 pin:gap-y-3 pin:rounded-3xl pin:border pin:p-5 grid min-w-0"
            >
              <span
                aria-hidden
                className="pin:hidden absolute inset-s-0 top-0 grid size-8 place-items-center rounded-full border bg-background text-sm font-semibold tabular-nums"
              >
                {i + 1}
                <span className="reach absolute -inset-px grid place-items-center rounded-full bg-primary text-primary-foreground">
                  {i + 1}
                </span>
              </span>
              {i < steps.length - 1 ? (
                <span
                  aria-hidden
                  className="pin:hidden absolute inset-s-4 top-10 bottom-0 w-px bg-border"
                >
                  <span className="rail-fill block size-full bg-primary" />
                </span>
              ) : null}
              {PHOTOS[i] ? (
                <Photo
                  name={PHOTOS[i]}
                  lazy={still || !near}
                  alt={step.photo}
                  sizes="(min-width: 64rem) 40rem, (min-width: 40rem) 50vw, 100vw"
                  className="unpin:aspect-video unpin:border pin:col-start-1 pin:row-start-2 pin:min-h-0 pin:bg-background pin:[&_img]:object-contain rounded-2xl"
                />
              ) : null}
              <div className="unpin:order-first pin:col-start-1 pin:row-start-1 wrap-anywhere">
                <p className="text-sm font-semibold text-brand-text tabular-nums">
                  {t("journey.progress", { n: i + 1, total: steps.length })}
                </p>
                <h3 className="long-words:max-md:text-xl mt-2 text-2xl font-semibold tracking-tight text-balance wrap-break-word sm:text-3xl">
                  {step.title}
                </h3>
                <p className="pin:text-base mt-2 text-pretty text-muted-foreground sm:text-lg">
                  {step.body}
                </p>
              </div>
              {near && !still ? (
                <LoadBoundary fallback={null}>
                  <Suspense>
                    <JourneyCard
                      index={i}
                      className="col-start-2 row-span-2 row-start-1 w-full self-center justify-self-center"
                    />
                  </Suspense>
                </LoadBoundary>
              ) : null}
            </li>
          ))}
        </m.ol>
      </div>
    </div>
  )
}

const stepProgress = (index: number, total: number) =>
  TRACK_START + TRACK_SPAN * (index / Math.max(total - 1, 1))

function Rail({ labels }: { labels: string[] }) {
  const { t } = useTranslation("home")
  const { progress } = useScene()
  const [active, setActive] = useState(0)
  const fill = useTransform(
    progress,
    [TRACK_START, TRACK_START + TRACK_SPAN],
    [0, 1]
  )
  const hint = useTransform(progress, [0.06, 0.18], [1, 0])

  useMotionValueEvent(progress, "change", (p) => {
    setActive(Math.round(trackAt(p) * (labels.length - 1)))
  })

  const jump = (event: MouseEvent<HTMLButtonElement>, index: number) => {
    const section = event.currentTarget.closest("section")
    if (!section) return
    window.scrollTo({
      top: pinScrollTop(section, stepProgress(index, labels.length)),
      behavior: "smooth",
    })
  }

  return (
    <div className="mt-4 max-lg:hidden">
      <div aria-hidden className="h-px bg-border">
        <m.div
          style={{ scaleX: fill }}
          className="h-px bg-brand ltr:origin-left rtl:origin-right"
        />
      </div>
      <ol className="mt-2 grid grid-cols-4 gap-4 text-sm tabular-nums">
        {labels.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              aria-label={t("journey.jump", { n: i + 1, title: label })}
              aria-current={i === active ? "step" : undefined}
              onClick={(event) => {
                jump(event, i)
              }}
              className="-ms-2 rounded-md p-2 text-start text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=step]:font-semibold aria-[current=step]:text-brand-text motion-reduce:transition-none"
            >
              <span className="text-foreground">{twoDigit(i + 1)}</span> {label}
            </button>
          </li>
        ))}
      </ol>
      <m.p
        aria-hidden
        style={{ opacity: hint }}
        className="cramped:hidden mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"
      >
        {t("journey.hint")}
        <ArrowRightIcon className="size-3.5 rtl:-scale-x-100" />
      </m.p>
    </div>
  )
}
