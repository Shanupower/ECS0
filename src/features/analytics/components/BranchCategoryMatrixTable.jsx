import * as React from 'react'
import { cn } from '../../../utils/cn'

function formatMoney(n) {
  if (n == null || Number.isNaN(Number(n))) return '—'
  try {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(Number(n))
  } catch {
    return String(n)
  }
}

function formatNumber(n) {
  if (n == null || Number.isNaN(Number(n))) return '0'
  try {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(Number(n))
  } catch {
    return String(n)
  }
}

/**
 * Branch & Category-wise Report Table.
 * Displays all branches in a single complete list without pagination.
 * Uses standard ECS report typography, styling, cell padding, and totals footer.
 */
export function BranchCategoryMatrixTable({ payload, className }) {
  const categories = payload?.categories || []
  const rows = payload?.rows || []
  const totals = payload?.totals || {}

  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-8 text-center text-sm text-[var(--dashboard-muted)]">
        No records found matching the selected filters.
      </div>
    )
  }

  return (
    <div className={cn('rounded-2xl border border-[var(--dashboard-border)] overflow-hidden bg-[var(--dashboard-card)]', className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[var(--dashboard-border)]/20 text-left text-[var(--dashboard-muted)]">
            {/* Tier 1: Category Names */}
            <tr>
              <th
                rowSpan={2}
                className="px-4 py-3 font-medium text-left whitespace-nowrap border-b border-[var(--dashboard-border)]/60 min-w-[200px]"
              >
                Branch
              </th>

              {categories.map((cat) => (
                <th
                  key={cat.key}
                  colSpan={2}
                  className="px-4 py-2.5 font-medium text-center whitespace-nowrap border-b border-l border-[var(--dashboard-border)]/60"
                >
                  {cat.label}
                </th>
              ))}

              <th
                colSpan={2}
                className="px-4 py-2.5 font-semibold text-center whitespace-nowrap border-b border-l-2 border-[var(--dashboard-border)]/80 text-[var(--dashboard-text)]"
              >
                Total
              </th>
            </tr>

            {/* Tier 2: Sub-headers */}
            <tr>
              {categories.map((cat) => (
                <React.Fragment key={`${cat.key}_sub`}>
                  <th className="px-4 py-2 text-right font-medium text-xs whitespace-nowrap border-l border-[var(--dashboard-border)]/60 min-w-[100px]">
                    Applications
                  </th>
                  <th className="px-4 py-2 text-right font-medium text-xs whitespace-nowrap min-w-[120px]">
                    Amount
                  </th>
                </React.Fragment>
              ))}

              <th className="px-4 py-2 text-right font-semibold text-xs whitespace-nowrap border-l-2 border-[var(--dashboard-border)]/80 text-[var(--dashboard-text)] min-w-[110px]">
                Applications
              </th>
              <th className="px-4 py-2 text-right font-semibold text-xs whitespace-nowrap text-[var(--dashboard-text)] min-w-[130px]">
                Amount
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.branch_code || row.branch_name}
                className="border-t border-[var(--dashboard-border)]/60 hover:bg-[var(--dashboard-border)]/10 transition-colors"
              >
                <td className="px-4 py-2.5 text-[var(--dashboard-text)] font-medium whitespace-nowrap">
                  {row.branch_name}
                </td>

                {categories.map((cat) => {
                  const catData = row.categories?.[cat.key] || { applications: 0, amount: 0 }
                  return (
                    <React.Fragment key={cat.key}>
                      <td className="px-4 py-2.5 text-right tabular-nums text-[var(--dashboard-text)] whitespace-nowrap border-l border-[var(--dashboard-border)]/30">
                        {formatNumber(catData.applications)}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-[var(--dashboard-text)] whitespace-nowrap">
                        {formatMoney(catData.amount)}
                      </td>
                    </React.Fragment>
                  )
                })}

                <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-[var(--dashboard-text)] whitespace-nowrap border-l-2 border-[var(--dashboard-border)]/60">
                  {formatNumber(row.total_applications)}
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-[var(--dashboard-text)] whitespace-nowrap">
                  {formatMoney(row.total_collected_amount)}
                </td>
              </tr>
            ))}
          </tbody>

          {/* Total Footer */}
          <tfoot className="border-t-2 border-[var(--dashboard-border)] bg-[var(--dashboard-border)]/15">
            <tr>
              <td className="px-4 py-3 font-semibold text-[var(--dashboard-text)] whitespace-nowrap">
                Total
              </td>

              {categories.map((cat) => {
                const catTotal = totals.categories?.[cat.key] || { applications: 0, amount: 0 }
                return (
                  <React.Fragment key={`tot_${cat.key}`}>
                    <td className="px-4 py-3 text-right font-semibold text-[var(--dashboard-text)] whitespace-nowrap tabular-nums border-l border-[var(--dashboard-border)]/30">
                      {formatNumber(catTotal.applications)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[var(--dashboard-text)] whitespace-nowrap tabular-nums">
                      {formatMoney(catTotal.amount)}
                    </td>
                  </React.Fragment>
                )
              })}

              <td className="px-4 py-3 text-right font-bold text-[var(--dashboard-text)] whitespace-nowrap tabular-nums border-l-2 border-[var(--dashboard-border)]/60">
                {formatNumber(totals.total_applications)}
              </td>
              <td className="px-4 py-3 text-right font-bold text-[var(--dashboard-text)] whitespace-nowrap tabular-nums">
                {formatMoney(totals.total_collected_amount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}
