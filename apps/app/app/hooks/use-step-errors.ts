import { useState } from "react"
import type { FieldValues, Path, UseFormReturn } from "react-hook-form"
import { useSearchParams } from "react-router"

/** Moves a Wizard between steps, and to its earliest field with an error. */
export function useStepErrors<T extends FieldValues, Step extends string>({
  form,
  steps,
  current,
}: {
  form: Pick<UseFormReturn<T>, "setFocus">
  steps: Partial<Record<Step, readonly string[]>>
  current: Step
}) {
  const [, setParams] = useSearchParams()
  const [pending, setPending] = useState<Path<T> | null>(null)
  const order: string[] = Object.values<readonly string[] | undefined>(
    steps
  ).flatMap((names) => names ?? [])
  const goTo = (step: Step) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.set("step", step)
        return next
      },
      { preventScrollReset: true }
    )
  }

  const stepOf = (name: string) =>
    (Object.keys(steps) as Step[]).find((id) => steps[id]?.includes(name))

  const showFirst = (names: string[]) => {
    const name = names
      .filter((n) => order.includes(n))
      .sort((a, b) => order.indexOf(a) - order.indexOf(b))[0] as
      Path<T> | undefined
    const step = name && stepOf(name)
    if (!name || !step) return false
    if (step === current) {
      form.setFocus(name)
    } else {
      setPending(name)
      goTo(step)
    }
    return true
  }

  // a step mounts after the last one animates out, so its field is focused from there
  const focusIn = (step: Step) => (element: HTMLElement | null) => {
    if (!element || !pending || stepOf(pending) !== step) return
    setPending(null)
    form.setFocus(pending)
  }

  return { goTo, showFirst, focusIn, stepOf }
}
