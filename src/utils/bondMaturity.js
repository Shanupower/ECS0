/**
 * Compute Bond/NCD maturity date (YYYY-MM-DD) by adding tenure months to the receipt date.
 * Clamps end-of-month dates (e.g. 2026-01-31 + 1 month -> 2026-02-28).
 */
export function computeBondMaturityDate(receiptDate, tenureMonths) {
  const s = String(receiptDate ?? '').trim().slice(0, 10)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!match) return null

  const months = Number(tenureMonths)
  if (!Number.isFinite(months) || months <= 0) return null

  const year = Number(match[1])
  const month = Number(match[2]) - 1
  const day = Number(match[3])
  const base = new Date(Date.UTC(year, month, day, 12, 0, 0))
  if (Number.isNaN(base.getTime())) return null

  base.setUTCDate(1)
  base.setUTCMonth(base.getUTCMonth() + Math.round(months))
  const lastDay = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0, 12)).getUTCDate()
  base.setUTCDate(Math.min(day, lastDay))

  const y = base.getUTCFullYear()
  const m = String(base.getUTCMonth() + 1).padStart(2, '0')
  const d = String(base.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
