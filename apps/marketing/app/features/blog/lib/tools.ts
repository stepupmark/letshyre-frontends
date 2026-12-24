const DAY = 86_400_000

/** A number input's value, or 0 while it's empty or half-typed. */
export const numberOf = (value: string) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : 0
}

/** What the extra days a role stays open cost, valuing each day at the salary it would earn. */
export function vacancyCost({
  salary,
  daysNow,
  daysTarget,
}: {
  salary: number
  daysNow: number
  daysTarget: number
}) {
  const perDay = salary / 365
  return { perDay, extra: Math.max(0, daysNow - daysTarget) * perDay }
}

// a longer notice overflows Date, and no contract asks for one
const MAX_NOTICE_DAYS = 3650

/**
 * When a notice period ends, and the buyout to leave by a chosen date. Calendar days, and a month
 * of pay over 30 days, the usual way Indian employers count it; their own policy decides.
 */
export function noticeBuyout({
  resignedOn,
  noticeDays: noticeInput,
  monthlyPay,
  joinOn,
}: {
  resignedOn: string
  noticeDays: number
  monthlyPay: number
  joinOn?: string
}) {
  const noticeDays = Math.min(noticeInput, MAX_NOTICE_DAYS)
  const free = Date.parse(`${resignedOn}T00:00:00Z`) + noticeDays * DAY
  const join = joinOn ? Date.parse(`${joinOn}T00:00:00Z`) : free
  const unserved = Math.min(
    noticeDays,
    Math.max(0, Math.round((free - join) / DAY))
  )
  return {
    freeFrom: new Date(free).toISOString().slice(0, 10),
    unserved,
    buyout: unserved * (monthlyPay / 30),
  }
}

// new tax regime, 2025-26: [upper limit, rate]
const SLABS: readonly [number, number][] = [
  [400_000, 0],
  [800_000, 0.05],
  [1_200_000, 0.1],
  [1_600_000, 0.15],
  [2_000_000, 0.2],
  [2_400_000, 0.25],
  [Infinity, 0.3],
]
const REBATE_LIMIT = 1_200_000
const STANDARD_DEDUCTION = 75_000
const CESS = 0.04
// professional tax, ₹200 a month in most states that levy it
const PROFESSIONAL_TAX = 2_400
// employer PF on basic, and gratuity at 15 days' basic per year (15/26/12)
const EMPLOYER_PF = 0.12
const GRATUITY = 0.0481

/** Income tax with cess on taxable salary under the new regime; no surcharge, so under ₹50 lakh. */
export function incomeTax(taxable: number) {
  let tax = 0
  let lower = 0
  for (const [upper, rate] of SLABS) {
    tax += Math.max(0, Math.min(taxable, upper) - lower) * rate
    lower = upper
  }
  // the rebate clears tax up to the limit, and marginal relief caps it at the income above it
  if (taxable <= REBATE_LIMIT) tax = 0
  else tax = Math.min(tax, taxable - REBATE_LIMIT)
  return Math.round(tax * (1 + CESS))
}

/**
 * What a CTC pays out: the fixed part monthly, the variable part after its own tax. Employer PF
 * and gratuity sit inside the CTC but never reach the payslip.
 */
export function ctcTakeHome({
  ctc,
  variableShare,
  basicShare,
}: {
  ctc: number
  variableShare: number
  basicShare: number
}) {
  const variable = ctc * Math.min(1, variableShare)
  const basic = Math.min(1, basicShare)
  const gross = (ctc - variable) / (1 + basic * (EMPLOYER_PF + GRATUITY))
  const employeePf = gross * basic * EMPLOYER_PF
  const fixedTax = incomeTax(Math.max(0, gross - STANDARD_DEDUCTION))
  const taxable = Math.max(0, gross + variable - STANDARD_DEDUCTION)
  const tax = incomeTax(taxable)
  return {
    monthly: (gross - employeePf - PROFESSIONAL_TAX - fixedTax) / 12,
    variable: variable - (tax - fixedTax),
    tax,
    taxable,
  }
}

/** The hike on paper against the hike in the monthly payslip, which tax and PF shrink. */
export function salaryHike({
  current,
  offered,
  variableShare,
  basicShare = 0.5,
}: {
  current: number
  offered: number
  variableShare: number
  basicShare?: number
}) {
  const now = ctcTakeHome({ ctc: current, variableShare, basicShare }).monthly
  const next = ctcTakeHome({ ctc: offered, variableShare, basicShare }).monthly
  return {
    ctcHike: current > 0 ? (offered - current) / current : 0,
    inHandHike: now > 0 ? (next - now) / now : 0,
    extraPerMonth: next - now,
  }
}

/**
 * The cash an offer pays in its first year: twelve payslips, the variable if paid in full and a
 * joining bonus, which is taxed on top of the rest of the year's income.
 */
export function offerYearOne({
  ctc,
  variableShare,
  joiningBonus,
  basicShare = 0.5,
}: {
  ctc: number
  variableShare: number
  joiningBonus: number
  basicShare?: number
}) {
  const pay = ctcTakeHome({ ctc, variableShare, basicShare })
  const bonusTax = incomeTax(pay.taxable + joiningBonus) - pay.tax
  return {
    monthly: pay.monthly,
    yearOne: pay.monthly * 12 + pay.variable + joiningBonus - bonusTax,
  }
}

/** A rupee amount in the unit Indian pay is talked about in, or nothing under a lakh. */
export function indianUnit(value: number) {
  if (value >= 10_000_000)
    return { unit: "crore", value: value / 10_000_000 } as const
  if (value >= 100_000) return { unit: "lakh", value: value / 100_000 } as const
  return undefined
}

/**
 * A joining bonus after the tax it adds to the year, and what leaving before the clause runs out
 * costs when it's paid back pro-rata or in full.
 */
export function bonusClawback({
  ctc,
  bonus,
  monthsStayed,
  lockMonths = 12,
}: {
  ctc: number
  bonus: number
  monthsStayed: number
  lockMonths?: number
}) {
  const pay = ctcTakeHome({ ctc, variableShare: 0, basicShare: 0.5 })
  const unserved = Math.min(lockMonths, Math.max(0, lockMonths - monthsStayed))
  return {
    inHand: bonus - (incomeTax(pay.taxable + bonus) - pay.tax),
    prorated: (bonus * unserved) / lockMonths,
    full: unserved > 0 ? bonus : 0,
  }
}

const WEEKS_PER_MONTH = 52 / 12
const WORKDAY_HOURS = 8

/** A commute over a month and a year, counting every week of the year as a working week. */
export function commuteCost({
  daysPerWeek,
  minutesPerTrip,
  costPerTrip,
}: {
  daysPerWeek: number
  minutesPerTrip: number
  costPerTrip: number
}) {
  const trips = Math.min(7, daysPerWeek) * WEEKS_PER_MONTH
  const hoursPerMonth = (trips * minutesPerTrip) / 60
  return {
    hoursPerMonth,
    costPerMonth: trips * costPerTrip,
    workdaysPerYear: (hoursPerMonth * 12) / WORKDAY_HOURS,
  }
}
