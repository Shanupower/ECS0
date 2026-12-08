import * as React from 'react'
import { cn } from '../../../utils/cn'

function formatCount(n) {
  if (n == null || Number.isNaN(Number(n))) return '0'
  try {
    return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Number(n))
  } catch {
    return String(n)
  }
}

function formatCcAmount(n) {
  if (n == null || Number.isNaN(Number(n))) return '0'
  const num = Number(n)
  try {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    }).format(num)
  } catch {
    return String(n)
  }
}

/**
 * Branch CC Report Table.
 * Displays all branches sorted A–Z (including zero-activity branches) with
 * Receipt Count, CC Collection, and a Grand Total footer row in standard
 * Business Analytics styling.
 */
export function BranchCcReportTable({ payload, className }) {
  const rows = payload?.rows || []
  const totals = payload?.totals || { total_branches: 0, total_receipts: 0, total_cc: 0 }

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
            <tr>
              <th className="px-4 py-3 font-medium text-left whitespace-nowrap border-b border-[var(--dashboard-border)]/60 min-w-[220px]">
                Branch
              </th>
              <th className="px-4 py-3 font-medium text-right whitespace-nowrap border-b border-l border-[var(--dashboard-border)]/60 min-w-[140px]">
                Receipt Count
              </th>
              <th className="px-4 py-3 font-medium text-right whitespace-nowrap border-b border-l border-[var(--dashboard-border)]/60 min-w-[180px]">
                CC Collection
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => {
              const receiptCount = Number(row.receipt_count) || 0
              const ccCollection = Number(row.cc_collection) || 0
              return (
                <tr
                  key={row.branch_code || row.branch_name}
                  className="border-t border-[var(--dashboard-border)]/60 hover:bg-[var(--dashboard-border)]/10 transition-colors"
                >
                  <td className="px-4 py-2.5 text-[var(--dashboard-text)] font-medium whitespace-nowrap">
                    {row.branch_name}
                  </td>
                  <td className={cn(
                    'px-4 py-2.5 text-right tabular-nums whitespace-nowrap border-l border-[var(--dashboard-border)]/30',
                    receiptCount === 0 ? 'text-[var(--dashboard-muted)]' : 'text-[var(--dashboard-text)]'
                  )}>
                    {formatCount(receiptCount)}
                  </td>
                  <td className={cn(
                    'px-4 py-2.5 text-right tabular-nums whitespace-nowrap border-l border-[var(--dashboard-border)]/30',
                    ccCollection === 0 ? 'text-[var(--dashboard-muted)]' : 'text-[var(--dashboard-text)] font-medium'
                  )}>
                    {formatCcAmount(ccCollection)}
                  </td>
                </tr>
              )
            })}
          </tbody>

          <tfoot className="border-t-2 border-[var(--dashboard-border)] bg-[var(--dashboard-border)]/15">
            <tr>
              <td className="px-4 py-3 font-bold text-[var(--dashboard-text)] whitespace-nowrap">
                Grand Total
              </td>
              <td className="px-4 py-3 text-right font-bold text-[var(--dashboard-text)] whitespace-nowrap tabular-nums border-l border-[var(--dashboard-border)]/30">
                {formatCount(totals.total_receipts)}
              </td>
              <td className="px-4 py-3 text-right font-bold text-[var(--dashboard-text)] whitespace-nowrap tabular-nums border-l border-[var(--dashboard-border)]/30">
                {formatCcAmount(totals.total_cc)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  )
}

