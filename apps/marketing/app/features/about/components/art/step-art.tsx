type ArtId = "interview" | "unlock"

const VIEW = "0 0 96 56"
const WAVE = [10, 22, 14, 28, 18, 24, 12]

/** A small drawing per step; each one moves a little when its step is hovered. */
export function StepArt({ id }: { id: ArtId }) {
  return (
    <svg viewBox={VIEW} aria-hidden="true" className="h-28 w-48">
      {id === "interview" && <Wave />}
      {id === "unlock" && <Padlock />}
    </svg>
  )
}

function Wave() {
  return (
    <>
      <rect
        x={2}
        y={6}
        width={92}
        height={44}
        rx={12}
        className="fill-brand-muted"
      />
      {WAVE.map((height, i) => (
        <rect
          key={i}
          x={18 + i * 9}
          y={28 - height / 2}
          width={5}
          height={height}
          rx={2.5}
          className="origin-center fill-brand transition-[scale] duration-300 ease-out transform-fill group-hover/step:scale-y-60 even:group-hover/step:scale-y-125 motion-reduce:transition-none"
        />
      ))}
    </>
  )
}

function Padlock() {
  return (
    <>
      <path
        d="M38 28 V20 A10 10 0 0 1 58 20 V28"
        strokeWidth={4}
        strokeLinecap="round"
        className="fill-none stroke-foreground/40 transition-[translate] duration-300 ease-out group-hover/step:-translate-y-1.5 motion-reduce:transition-none"
      />
      <rect
        x={30}
        y={26}
        width={36}
        height={28}
        rx={7}
        className="fill-brand"
      />
      <circle cx={48} cy={38} r={3.5} className="fill-primary-foreground" />
      <rect
        x={46.5}
        y={39}
        width={3}
        height={8}
        rx={1.5}
        className="fill-primary-foreground"
      />
    </>
  )
}
