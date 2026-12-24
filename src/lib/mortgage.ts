export function monthlyRepayment(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  const n = years * 12
  if (principal <= 0 || n <= 0) return 0
  const r = annualRatePct / 100 / 12
  if (r === 0) return principal / n
  const factor = (1 + r) ** n
  return (principal * r * factor) / (factor - 1)
}
