import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type SyntheticEvent,
} from "react"

import {
  failureOf,
  linkExpiry,
  parseSpeed,
  positionStore,
  speedStore,
  SPEEDS,
  typeOfLink,
  type Failure,
} from "../lib/recording"

// ask for a new signed link this long before the old one runs out
const REFRESH_LEAD = 60_000
// the longest wait setTimeout can hold
const MAX_DELAY = 2 ** 31 - 1

type Media = SyntheticEvent<HTMLVideoElement>

const ignore = () => {
  /* the browser refuses a play that no click started; the player stays paused */
}

export function useRecording({
  src,
  onRefresh,
  onDuration,
}: {
  src: string
  onRefresh?: () => void
  onDuration?: (seconds: number) => void
}) {
  // where the viewer was, kept across a new link and a failed load
  const last = useRef({ at: 0, playing: false })
  const saved = useRef(0)
  const probing = useRef(false)
  const [failure, setFailure] = useState<{ src: string; kind: Failure } | null>(
    null
  )
  const position = positionStore(src)
  const canRefresh = onRefresh !== undefined

  const refresh = useEffectEvent(() => {
    onRefresh?.()
  })
  useEffect(() => {
    if (!canRefresh) return
    const expiry = linkExpiry(src)
    if (expiry === null) return
    const wait = expiry - REFRESH_LEAD - Date.now()
    // a link that is already about to run out is left to the retry
    if (wait <= 0 || wait > MAX_DELAY) return
    const id = setTimeout(refresh, wait)
    return () => {
      clearTimeout(id)
    }
  }, [src, canRefresh])

  const begin = (el: HTMLVideoElement) => {
    const { at, playing } = last.current
    const stored = Number(position.read()) || 0
    const target =
      at > 0 && at < el.duration
        ? at
        : stored > 5 && stored < el.duration - 5
          ? stored
          : 0
    if (el.currentTime !== target) el.currentTime = target
    const speed = parseSpeed(speedStore.read())
    el.defaultPlaybackRate = speed
    el.playbackRate = speed
    onDuration?.(el.duration)
    if (playing) el.play().catch(ignore)
  }

  const handlers = {
    onLoadedMetadata: (event: Media) => {
      const el = event.currentTarget
      // browser-recorded WebM has no duration until the end has been read, so seeking
      // there makes the browser find it
      if (el.duration === Infinity) {
        probing.current = true
        el.currentTime = Number.MAX_SAFE_INTEGER
        return
      }
      begin(el)
    },
    onDurationChange: (event: Media) => {
      const el = event.currentTarget
      if (!probing.current || !Number.isFinite(el.duration)) return
      probing.current = false
      begin(el)
    },
    onTimeUpdate: (event: Media) => {
      const el = event.currentTarget
      // a new link resets the time to 0 before it loads
      if (probing.current || el.readyState === 0) return
      last.current.at = el.currentTime
      if (Math.abs(el.currentTime - saved.current) < 5) return
      saved.current = el.currentTime
      position.write(String(Math.floor(el.currentTime)))
    },
    onPlay: () => {
      last.current.playing = true
    },
    onPause: (event: Media) => {
      if (event.currentTarget.readyState > 0) last.current.playing = false
    },
    onEnded: () => {
      last.current = { at: 0, playing: false }
      position.remove()
    },
    onRateChange: (event: Media) => {
      const el = event.currentTarget
      const rate = el.playbackRate
      if (el.readyState === 0 || !SPEEDS.some((s) => s === rate)) return
      // the browser's own speed menu only sets this load's rate
      el.defaultPlaybackRate = rate
      speedStore.write(String(rate))
    },
    onError: (event: Media) => {
      const el = event.currentTarget
      const type = typeOfLink(src)
      if (last.current.at > 0)
        position.write(String(Math.floor(last.current.at)))
      setFailure({
        src,
        kind: failureOf({
          code: el.error?.code,
          expiry: linkExpiry(src),
          now: Date.now(),
          playable: type ? el.canPlayType(type) !== "" : null,
        }),
      })
    },
  }

  return {
    handlers,
    failure: failure?.src === src ? failure.kind : null,
    retry: () => {
      setFailure(null)
      onRefresh?.()
    },
  }
}
