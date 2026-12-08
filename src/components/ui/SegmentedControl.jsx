import React from 'react'
import { cn } from '../../utils/cn'

/**
 * Pill group for view modes / filters. Selected segment uses theme accent.
 * @param {Object} props
 * @param {{ value: string, label: string }[]} props.options
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {string} [props.className]
 */
export function SegmentedControl({ options, value, onChange, className, fullWidth = false, pill = false }) {
  return (
    <div
      className={cn(
        fullWidth ? 'flex w-full' : 'inline-flex',
        pill ? 'rounded-full gap-0.5' : 'rounded-input',
        'border border-[var(--stroke)] bg-[var(--card-bg-opaque)] p-1 min-h-[46px] items-center',
        className
      )}
      role="tablist"
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            pill ? 'rounded-full px-4 py-2' : 'rounded-[8px] px-3 sm:px-4 py-2',
            'text-caption font-medium transition-colors text-center whitespace-nowrap',
            fullWidth && 'flex-1',
            value === opt.value
              ? 'bg-[var(--dashboard-primary)] text-white shadow-sm font-semibold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-hover)]'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
