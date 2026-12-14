import { cn } from "@workspace/ui/lib/utils"

const RACKS = [32, 66, 100]

/**
 * A browser window and LetsHyre's servers on one cable, unplugged at the end that isn't answering.
 * While retrying, the gap carries a moving signal.
 */
export function ConnectionArt({
  broken,
  retrying,
  className,
}: {
  broken: "device" | "server"
  retrying: boolean
  className?: string
}) {
  const server = broken === "server"
  return (
    <svg viewBox="0 0 320 204" aria-hidden="true" className={className}>
      {/* drawn with the gap at the servers; mirrored when the gap is at the device */}
      <g transform={server ? undefined : "matrix(-1 0 0 1 320 0)"}>
        <path
          d="M80 116 C80 190 118 186 168 186"
          strokeWidth={2.5}
          strokeLinecap="round"
          className="fill-none stroke-brand"
        />
        <path
          d="M240 116 C240 168 236 186 216 186"
          strokeWidth={2.5}
          strokeLinecap="round"
          className="fill-none stroke-muted-foreground/40"
        />
        <path
          d="M184 182 H191 M184 190 H191"
          strokeWidth={2.5}
          strokeLinecap="round"
          className="stroke-brand"
        />
        <rect
          x={166}
          y={177}
          width={18}
          height={18}
          rx={5}
          className="fill-brand"
        />
        <path
          d="M220 177 H209 A5 5 0 0 0 204 182 V190 A5 5 0 0 0 209 195 H220 Z"
          strokeWidth={2}
          strokeLinejoin="round"
          className="fill-card stroke-muted-foreground/50"
        />
        <path
          d="M209 183 H213 M209 189 H213"
          strokeWidth={2}
          strokeLinecap="round"
          className="stroke-muted-foreground/50"
        />
        <path
          d="M191 186 H204"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="4 6"
          className={cn(
            "stroke-brand transition-opacity duration-200 motion-reduce:transition-none",
            retrying ? "flow" : "opacity-0"
          )}
        />
      </g>

      <rect
        x={14}
        y={20}
        width={132}
        height={108}
        rx={10}
        className="fill-card stroke-border"
      />
      <path d="M14 40 H146" className="stroke-border" />
      <rect
        x={26}
        y={27}
        width={72}
        height={6}
        rx={3}
        className="fill-muted-foreground/20"
      />
      <circle
        cx={43}
        cy={65}
        r={13}
        strokeDasharray="4 4"
        strokeWidth={1.5}
        className="fill-none stroke-muted-foreground/50"
      />
      <rect
        x={66}
        y={56}
        width={58}
        height={7}
        rx={3.5}
        className="fill-muted-foreground/25"
      />
      <rect
        x={66}
        y={69}
        width={38}
        height={6}
        rx={3}
        className="fill-muted-foreground/15"
      />
      {[30, 66, 102].map((x) => (
        <rect
          key={x}
          x={x}
          y={94}
          width={28}
          height={20}
          rx={5}
          strokeDasharray="4 4"
          className="fill-none stroke-muted-foreground/40"
        />
      ))}

      {RACKS.map((y, i) => (
        <g key={y}>
          <rect
            x={184}
            y={y - 12}
            width={112}
            height={28}
            rx={7}
            className="fill-card stroke-border"
          />
          <circle
            cx={199}
            cy={y + 2}
            r={3.5}
            className={server ? "fill-muted-foreground/35" : "fill-success"}
          />
          <rect
            x={212}
            y={y - 1}
            width={[46, 30, 38][i]}
            height={6}
            rx={3}
            className="fill-muted-foreground/20"
          />
          <path
            d={`M272 ${y - 3} V${y + 7} M279 ${y - 3} V${y + 7} M286 ${y - 3} V${y + 7}`}
            strokeWidth={2}
            strokeLinecap="round"
            className="stroke-muted-foreground/20"
          />
        </g>
      ))}
    </svg>
  )
}
