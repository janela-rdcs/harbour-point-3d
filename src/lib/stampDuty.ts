export const PREMIUM_THRESHOLD = 3_870_000
export const FIRST_HOME_EXEMPT = 800_000
export const FIRST_HOME_CAP = 1_000_000
export const FOREIGN_SURCHARGE_RATE = 0.09

export interface DutyResult {
  dutiableValue: number
  standardDuty: number
  concession: number
  dutyPayable: number
  surcharge: number
  total: number
  band: string
  firstHomeNote: string | null
}

function perHundred(amount: number, rate: number): number {
  return Math.ceil(amount / 100) * rate
}

export function standardTransferDuty(value: number): { duty: number; band: string } {
  const v = Math.max(0, value)
  if (v <= 0) return { duty: 0, band: 'Nil' }
  if (v <= 18_000) {
    return { duty: Math.max(20, perHundred(v, 1.25)), band: '$0 – $18,000' }
  }
  if (v <= 38_000) {
    return { duty: 225 + perHundred(v - 18_000, 1.5), band: '$18,001 – $38,000' }
  }
  if (v <= 103_000) {
    return { duty: 525 + perHundred(v - 38_000, 1.75), band: '$38,001 – $103,000' }
  }
  if (v <= 387_000) {
    return { duty: 1_662 + perHundred(v - 103_000, 3.5), band: '$103,001 – $387,000' }
  }
  if (v <= 1_290_000) {
    return { duty: 11_602 + perHundred(v - 387_000, 4.5), band: '$387,001 – $1,290,000' }
  }
  if (v <= PREMIUM_THRESHOLD) {
    return {
      duty: 52_237 + perHundred(v - 1_290_000, 5.5),
      band: '$1,290,001 – $3,870,000',
    }
  }
  return {
    duty: 194_137 + perHundred(v - PREMIUM_THRESHOLD, 7),
    band: 'Premium residential over $3,870,000',
  }
}

export function firstHomeDuty(value: number, standardDuty: number): {
  duty: number
  note: string | null
} {
  if (value <= FIRST_HOME_EXEMPT) {
    return { duty: 0, note: 'First Home Buyers Assistance Scheme — no duty on homes up to $800,000.' }
  }
  if (value < FIRST_HOME_CAP) {
    const concessionDuty = Math.round(standardDuty * ((value - FIRST_HOME_EXEMPT) / 200_000))
    return {
      duty: concessionDuty,
      note: 'First-home concession applies under $1,000,000 (indicative sliding scale).',
    }
  }
  return {
    duty: standardDuty,
    note: 'No first-home concession applies above $1,000,000.',
  }
}

export function calculateDuty(
  value: number,
  options: { firstHome: boolean; foreignBuyer: boolean },
): DutyResult {
  const { duty, band } = standardTransferDuty(value)
  let dutyPayable = duty
  let firstHomeNote: string | null = null
  if (options.firstHome) {
    const fh = firstHomeDuty(value, duty)
    dutyPayable = fh.duty
    firstHomeNote = fh.note
  }
  const surcharge = options.foreignBuyer ? Math.round(value * FOREIGN_SURCHARGE_RATE) : 0
  return {
    dutiableValue: value,
    standardDuty: duty,
    concession: duty - dutyPayable,
    dutyPayable,
    surcharge,
    total: dutyPayable + surcharge,
    band,
    firstHomeNote,
  }
}
