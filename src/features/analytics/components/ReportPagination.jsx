import * as React from 'react'
import {
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight
} from 'react-icons/fi'
import { Card } from '../../../components/ui/Card.jsx'

export function ReportPagination({
  page = 1,
  pageSize = 25,
  total = 0,
  onChange,
  onPageSizeChange,
  pageSizeOptions = [25, 50, 100, 200],
  className = ''
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const start = total === 0 ? 0 : Math.min((page - 1) * pageSize + 1, total)
  const end = Math.min(page * pageSize, total)

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return
    onChange?.(newPage)
  }

  return (
    <Card padding="sm" className={`flex flex-col sm:flex-row items-center justify-between gap-3 text-sm ${className}`}>
      <div className="text-[var(--text-secondary)] text-xs sm:text-sm">
        Showing <b className="text-[var(--text-primary)]">{start}</b> to{' '}
        <b className="text-[var(--text-primary)]">{end}</b> of{' '}
        <b className="text-[var(--text-primary)]">{total}</b>
      </div>

      <div className="flex items-center gap-2">
        {/* Page Size Selector */}
        {onPageSizeChange && (
          <select
            value={pageSize}
            onChange={(e) => {
              const newSize = Number(e.target.value)
              onPageSizeChange(newSize)
              if (page !== 1) {
                onChange?.(1)
              }
            }}
            aria-label="Items per page"
            className="px-2 py-1 rounded-lg border border-[var(--stroke)] bg-[var(--card-bg-opaque)] text-xs sm:text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] cursor-pointer"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handlePageChange(1)}
            disabled={page <= 1}
            aria-label="First page"
            className="p-1.5 rounded-lg border border-[var(--stroke)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <FiChevronsLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handlePageChange(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className="p-1.5 rounded-lg border border-[var(--stroke)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <FiChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-2.5 py-1 text-xs sm:text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() => handlePageChange(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className="p-1.5 rounded-lg border border-[var(--stroke)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <FiChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => handlePageChange(totalPages)}
            disabled={page >= totalPages}
            aria-label="Last page"
            className="p-1.5 rounded-lg border border-[var(--stroke)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <FiChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Card>
  )
}
export default ReportPagination
