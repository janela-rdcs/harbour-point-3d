import { calculateDuty, standardTransferDuty } from '../src/lib/stampDuty.ts'

const checks: Array<[number, number]> = [
  [1_350_000, 55_537],
  [4_000_000, 203_237],
  [1_850_000, 83_037],
  [2_200_000, 102_287],
  [3_400_000, 168_287],
  [3_950_000, 199_737],
  [4_800_000, 259_237],
  [6_500_000, 378_237],
  [8_900_000, 546_237],
  [11_800_000, 749_237],
  [10_200_000, 637_237],
  [2_550_000, 121_537],
  [8_250_000, 500_737],
  [3_900_000, 196_237],
  [4_725_000, 253_987],
  [11_500_000, 728_237],
  [1_920_000, 86_887],
]

let failed = 0
for (const [price, expected] of checks) {
  const duty = standardTransferDuty(price).duty
  if (duty !== expected) {
    console.error(`Duty mismatch for ${price}: got ${duty}, expected ${expected}`)
    failed += 1
  }
}

const foreign = calculateDuty(1_850_000, { firstHome: false, foreignBuyer: true })
if (foreign.total !== 249_537) {
  console.error(`Foreign total mismatch: ${foreign.total}`)
  failed += 1
}

const firstHome = calculateDuty(2_550_000, { firstHome: true, foreignBuyer: false })
if (!firstHome.firstHomeNote?.includes('No first-home concession')) {
  console.error('Expected first-home note above $1,000,000')
  failed += 1
}

if (failed) {
  process.exit(1)
}
console.log(`Stamp duty checks passed (${checks.length} brackets).`)
