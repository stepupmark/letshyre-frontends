import type { CSSProperties } from "react"

const wait = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })

const NAV = [62, 80, 98, 116]

/** A dashboard window whose address points at a page that isn't there. */
export function NotFoundArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" aria-hidden="true" className={className}>
      <rect
        x={8}
        y={8}
        width={304}
        height={224}
        rx={14}
        className="fill-card stroke-border"
      />
      <path d="M 8 44 H 312" className="stroke-border" />
      <rect
        x={24}
        y={17}
        width={272}
        height={18}
        rx={9}
        className="fill-muted"
      />
      <rect
        x={34}
        y={23}
        width={40}
        height={6}
        rx={3}
        className="fill-muted-foreground/30"
      />
      <rect
        x={82}
        y={23}
        width={46}
        height={6}
        rx={3}
        className="fill-muted-foreground/20"
      />
      <rect
        x={136}
        y={21}
        width={58}
        height={10}
        rx={5}
        strokeDasharray="3 3"
        strokeWidth={1.5}
        className="pop fill-none stroke-brand"
        style={wait(200)}
      />

      <path d="M 76 44 V 232" className="stroke-border" />
      {NAV.map((y, i) => (
        <rect
          key={y}
          x={20}
          y={y}
          width={i === 0 ? 44 : 36}
          height={8}
          rx={4}
          className={i === 0 ? "fill-brand-muted" : "fill-muted-foreground/15"}
        />
      ))}

      {[92, 198].map((x, i) => (
        <g key={x} className="settle" style={wait(i * 120)}>
          <rect
            x={x}
            y={58}
            width={100}
            height={70}
            rx={8}
            className="fill-background stroke-border"
          />
          <rect
            x={x + 12}
            y={72}
            width={44}
            height={6}
            rx={3}
            className="fill-muted-foreground/30"
          />
          <rect
            x={x + 12}
            y={86}
            width={70}
            height={5}
            rx={2.5}
            className="fill-muted-foreground/15"
          />
          <rect
            x={x + 12}
            y={98}
            width={56}
            height={5}
            rx={2.5}
            className="fill-muted-foreground/15"
          />
        </g>
      ))}

      <rect
        x={92}
        y={144}
        width={206}
        height={72}
        rx={8}
        strokeDasharray="6 6"
        strokeWidth={1.5}
        className="fill-none stroke-muted-foreground/40"
      />
      <path
        d="M 165 31 C 165 90, 196 110, 196 172"
        pathLength={1}
        strokeWidth={2}
        strokeLinecap="round"
        className="draw fill-none stroke-brand"
      />
      <g className="pop" style={wait(1200)}>
        <circle cx={196} cy={180} r={9} className="fill-brand-muted" />
        <circle cx={196} cy={180} r={3.5} className="fill-brand" />
      </g>
    </svg>
  )
}
