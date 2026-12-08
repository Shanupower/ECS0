import * as React from 'react'
import { Input } from '../../../components/ui/Input.jsx'
import { Button } from '../../../components/ui/Button.jsx'
import { Switch } from '../../../components/ui/Switch.jsx'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../../../components/ui/Select.jsx'
import {
  RECEIPT_PRODUCT_CATEGORY_FILTER_OPTIONS,
  RECEIPT_PRODUCT_CATEGORY_KEYS
} from '../../../data/receipt_product_categories.js'
import {
  buildInvestorOptions,
  filterBranchOptions,
  filterInvestorOptions,
  filterRmOptions,
  filterIssuerOptions,
  filterSchemeOptions,
  formatBranchOptionLabel,
  formatInvestorOptionLabel,
  formatRmOptionLabel,
  formatIssuerOptionLabel,
  formatSchemeOptionLabel,
  toggleListValue
} from '../lib/report-filters.js'
import { RECEIPT_ERROR_TYPE_OPTIONS, USER_ROLE_FILTER_OPTIONS } from '../report-meta.js'
import { api } from '../../../api.js'

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--dashboard-muted)] mb-2">{children}</p>
  )
}

function SelectionChips({ items = [], onRemove, onClear }) {
  if (!items.length) return null
  return (
    <div className="flex flex-wrap gap-1.5 mt-2 mb-1">
      {items.map((item) => (
        <span
          key={item.key}
          className="inline-flex items-center gap-1 rounded-lg border border-[var(--dashboard-border)] bg-[var(--dashboard-border)]/25 px-2 py-0.5 text-xs text-[var(--dashboard-text)]"
        >
          <span className="truncate max-w-[200px]">{item.label}</span>
          <button
            type="button"
            onClick={() => onRemove(item.key)}
            className="text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)]"
            aria-label={`Remove ${item.label}`}
          >
            ×
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="px-2 py-0.5 text-xs text-[var(--dashboard-muted)] hover:text-[var(--dashboard-text)]"
      >
        Clear all
      </button>
    </div>
  )
}

function ChipToggleMultiSelect({ value = [], onChange, options = [], emptyLabel }) {
  if (!options.length) {
    return <div className="text-xs text-[var(--dashboard-muted)]">{emptyLabel}</div>
  }
  return (
    <div className="flex flex-wrap gap-1">
      {options.map((opt) => {
        const id = typeof opt === 'string' ? opt : opt.value
        const label = typeof opt === 'string' ? opt : opt.label
        const active = (value || []).includes(id)
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(toggleListValue(value, id))}
            className={`px-2 py-1 text-[11px] rounded-lg border transition-colors ${
              active
                ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                : 'border-[var(--dashboard-border)] bg-[var(--dashboard-card)] text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-border)]/40'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

function getAnalyticsDatePresets() {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()

  const fmt = (d) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  const qStartMonth = Math.floor(currentMonth / 3) * 3
  const last6mDate = new Date(now)
  last6mDate.setMonth(last6mDate.getMonth() - 6)

  const todayStr = fmt(now)

  return [
    {
      id: 'today',
      label: 'Today',
      from: todayStr,
      to: todayStr
    },
    {
      id: 'this_month',
      label: 'This Month',
      from: fmt(new Date(currentYear, currentMonth, 1)),
      to: fmt(new Date(currentYear, currentMonth + 1, 0))
    },
    {
      id: 'last_month',
      label: 'Last Month',
      from: fmt(new Date(currentYear, currentMonth - 1, 1)),
      to: fmt(new Date(currentYear, currentMonth, 0))
    },
    {
      id: 'this_quarter',
      label: 'This Quarter',
      from: fmt(new Date(currentYear, qStartMonth, 1)),
      to: fmt(new Date(currentYear, qStartMonth + 3, 0))
    },
    {
      id: 'last_6_months',
      label: 'Last 6 Months',
      from: fmt(last6mDate),
      to: fmt(now)
    },
    {
      id: 'ytd',
      label: 'YTD',
      from: `${currentYear}-01-01`,
      to: fmt(now)
    }
  ]
}

function SearchableMultiFilterDropdown({
  value = [],
  options = [],
  onChange,
  filterOptions,
  formatOptionLabel,
  placeholder,
  fallbackPlaceholder,
  allLabel,
  emptyLabel,
  metaKey = 'email',
  showValueBadge = true,
  disabled = false
}) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const listboxId = React.useId()
  const selectedSet = React.useMemo(() => new Set((value || []).map(String)), [value])
  const filtered = React.useMemo(() => filterOptions(options, query).slice(0, 50), [filterOptions, options, query])
  const selectedOptions = React.useMemo(
    () => options.filter((o) => selectedSet.has(String(o.value))),
    [options, selectedSet]
  )
  const triggerLabel =
    selectedOptions.length === 0
      ? placeholder
      : selectedOptions.length === 1
        ? formatOptionLabel(selectedOptions[0])
        : `${selectedOptions.length} selected`

  const toggle = (optValue) => {
    onChange(toggleListValue(value, optValue))
  }

  if (!options.length) {
    return (
      <Input
        placeholder={disabled ? placeholder : fallbackPlaceholder}
        value={(value || []).join(', ')}
        onChange={(e) =>
          onChange(
            e.target.value
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          )
        }
        disabled={disabled}
        className="min-h-10"
      />
    )
  }

  const closedDisplayValue = !open && selectedOptions.length > 0 ? triggerLabel : ''

  return (
    <div className={`relative min-w-0${disabled ? ' opacity-60 pointer-events-none' : ''}`}>
      <Input
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        placeholder={placeholder}
        value={open ? query : closedDisplayValue}
        readOnly={!open && selectedOptions.length > 0}
        disabled={disabled}
        title={closedDisplayValue || undefined}
        onFocus={() => {
          if (disabled) return
          setOpen(true)
          setQuery('')
        }}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false)
            setQuery('')
          }
        }}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 150)
        }}
        className={`min-h-10 truncate ${selectedOptions.length > 0 ? 'pr-16' : ''}`}
      />
      {selectedOptions.length > 0 && (
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            onChange([])
            setQuery('')
            setOpen(false)
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-border)]/50 hover:text-[var(--dashboard-text)]"
        >
          Clear
        </button>
      )}
      {open && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-1 text-sm text-[var(--dashboard-text)] shadow-glass-md"
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onChange([])
              setOpen(false)
              setQuery('')
            }}
            className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left hover:bg-[var(--dashboard-border)]/40"
          >
            <span>{allLabel}</span>
            <span className="text-xs text-[var(--dashboard-muted)]">No filter</span>
          </button>
          {filtered.map((option) => {
            const checked = selectedSet.has(String(option.value))
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={checked}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggle(option.value)}
                className="flex w-full items-start justify-between gap-3 rounded-lg px-2 py-2 text-left hover:bg-[var(--dashboard-border)]/40"
              >
                <span className="min-w-0 flex items-start gap-2">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                      checked ? 'border-[var(--accent)] bg-[var(--accent)] text-white' : 'border-[var(--dashboard-border)]'
                    }`}
                  >
                    {checked ? '✓' : ''}
                  </span>
                  <span>
                    <span className="block truncate font-medium">{option.label}</span>
                    {option[metaKey] ? (
                      <span className="block truncate text-xs text-[var(--dashboard-muted)]">{option[metaKey]}</span>
                    ) : null}
                  </span>
                </span>
                {showValueBadge && option.label !== String(option.value) ? (
                  <span className="shrink-0 rounded-md bg-[var(--dashboard-border)]/35 px-1.5 py-0.5 text-xs text-[var(--dashboard-muted)]">
                    {option.value}
                  </span>
                ) : null}
              </button>
            )
          })}
          {filtered.length === 0 && (
            <div className="px-2 py-3 text-sm text-[var(--dashboard-muted)]">{emptyLabel}</div>
          )}
        </div>
      )}
      <SelectionChips
        items={selectedOptions.map((o) => ({ key: o.value, label: formatOptionLabel(o) }))}
        onRemove={(key) => onChange((value || []).filter((v) => String(v) !== String(key)))}
        onClear={() => onChange([])}
      />
    </div>
  )
}

function InvestorMultiSelect({ value = [], selectedOptions = [], onChange, token }) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [searchOptions, setSearchOptions] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [picked, setPicked] = React.useState(() => selectedOptions)
  const listboxId = React.useId()
  const selectedSet = React.useMemo(() => new Set((value || []).map(String)), [value])

  React.useEffect(() => {
    setPicked((prev) => {
      const map = new Map(prev.map((o) => [String(o.value), o]))
      for (const id of value || []) {
        const key = String(id)
        if (!map.has(key)) map.set(key, { value: key, label: key })
      }
      return Array.from(map.values()).filter((o) => selectedSet.has(String(o.value)))
    })
  }, [value, selectedSet])

  const filtered = React.useMemo(() => filterInvestorOptions(searchOptions, query).slice(0, 50), [searchOptions, query])

  React.useEffect(() => {
    if (!open || !token) return
    const q = query.trim()
    if (q.length < 2) {
      setSearchOptions([])
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    const timer = window.setTimeout(() => {
      api
        .searchInvestors(token, { q, limit: '20' })
        .then((result) => {
          if (!cancelled) setSearchOptions(buildInvestorOptions(result))
        })
        .catch(() => {
          if (!cancelled) setSearchOptions([])
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }, 250)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [open, query, token])

  const addInvestor = (option) => {
    const key = String(option.value)
    if (!selectedSet.has(key)) {
      onChange([...(value || []), key])
      setPicked((prev) => {
        const map = new Map(prev.map((o) => [String(o.value), o]))
        map.set(key, option)
        return Array.from(map.values())
      })
    }
    setQuery('')
  }

  if (!token) {
    return (
      <Input
        placeholder="Investor IDs (comma-separated)"
        value={(value || []).join(', ')}
        onChange={(e) =>
          onChange(
            e.target.value
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          )
        }
        className="min-h-10"
      />
    )
  }

  return (
    <div className="relative">
      <Input
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        placeholder={
          picked.length ? `${picked.length} investor(s) selected — search to add more` : 'Search investor by name, PAN, or ID'
        }
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            setOpen(false)
            setQuery('')
          }
        }}
        onBlur={() => {
          window.setTimeout(() => setOpen(false), 150)
        }}
        className="min-h-10"
      />
      {open && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-50 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card)] p-1 text-sm shadow-glass-md"
        >
          {query.trim().length < 2 && (
            <div className="px-2 py-3 text-sm text-[var(--dashboard-muted)]">Type at least 2 characters to search.</div>
          )}
          {query.trim().length >= 2 && loading && (
            <div className="px-2 py-3 text-sm text-[var(--dashboard-muted)]">Searching investors…</div>
          )}
          {query.trim().length >= 2 &&
            !loading &&
            filtered.map((option) => {
              const checked = selectedSet.has(String(option.value))
              return (
                <button
                  key={option.value}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addInvestor(option)}
                  disabled={checked}
                  className="flex w-full items-start justify-between gap-3 rounded-lg px-2 py-2 text-left hover:bg-[var(--dashboard-border)]/40 disabled:opacity-50"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{option.label}</span>
                    <span className="block truncate text-xs text-[var(--dashboard-muted)]">
                      {[option.pan, option.mobile].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-[var(--dashboard-muted)]">{checked ? 'Added' : option.value}</span>
                </button>
              )
            })}
          {query.trim().length >= 2 && !loading && filtered.length === 0 && (
            <div className="px-2 py-3 text-sm text-[var(--dashboard-muted)]">No matching investor found.</div>
          )}
        </div>
      )}
      <SelectionChips
        items={picked.filter((o) => selectedSet.has(String(o.value))).map((o) => ({
          key: o.value,
          label: formatInvestorOptionLabel(o)
        }))}
        onRemove={(key) => onChange((value || []).filter((v) => String(v) !== String(key)))}
        onClear={() => onChange([])}
      />
    </div>
  )
}

/**
 * @param {{
 *   from: string,
 *   to: string,
 *   dateBasis: string,
 *   branchCodes: string[],
 *   empCodes: string[],
 *   productCategories: string[],
 *   schemeCategories: string[],
 *   txnTypes: string[],
 *   investorIds: string[],
 *   search: string,
 *   groupBy: string,
 *   includePending: boolean,
 *   hideCc: boolean,
 *   hideSi: boolean,
 *   onChange: (patch: object) => void,
 *   onApply: () => void,
 *   onReset?: () => void,
 *   showGroupBy?: boolean,
 *   showIncludePending?: boolean,
 *   token?: string,
 *   filterProfile?: 'fullReceipt' | 'datesSearch' | 'minimal' | 'customerDetail' | 'adminUsers',
 *   requireInvestorSelection?: boolean,
 *   customerSearch?: string,
 *   dateBasisOptions?: Array<{ value: string, label: string }>
 *   branchOptions?: Array<{ value: string, label: string, type?: string, aliases?: string[], searchText: string }>
 *   rmOptions?: Array<{ value: string, label: string, email?: string, role?: string, searchText: string }>
 *   schemeCategoryOptions?: string[]
 *   schemeCategoriesLoading?: boolean
 *   appliedFrom?: string
 *   appliedTo?: string
 *   appliedDateBasis?: string
 *   allowedFilters?: string[]
 * }} props
 */
export function ReportFilterBar({
  from,
  to,
  dateBasis,
  branchCodes,
  empCodes,
  productCategories,
  schemeCategories,
  txnTypes = [],
  issuerNames,
  schemeNames,
  investorIds,
  groupBy,
  includePending,
  hideCc,
  hideSi,
  onChange,
  onApply,
  onReset,
  showGroupBy,
  showIncludePending,
  token,
  filterProfile = 'fullReceipt',
  requireInvestorSelection = false,
  customerSearch = '',
  dateBasisOptions = [
    { value: 'receipt', label: 'Receipt date' },
    { value: 'transaction', label: 'Transaction date' }
  ],
  branchOptions = [],
  rmOptions = [],
  schemeCategoryOptions = [],
  schemeCategoriesLoading = false,
  issuerOptions = [],
  schemeOptions = [],
  issuerLoading = false,
  schemeLoading = false,
  showIssuerSchemeFilters = false,
  showFundSearch = false,
  fundSearch = '',
  showErrorTypeFilter = false,
  errorTypes = [],
  appliedFrom = '',
  appliedTo = '',
  appliedDateBasis = '',
  allowedFilters,
  reportSlug = '',
  roleFilters = [],
  activeOnly = false,
  includeImpersonation = false,
  search = ''
}) {
  const isCustomerDetail = filterProfile === 'customerDetail'
  const isAdminUsers = filterProfile === 'adminUsers'
  const canBranchFilter = !allowedFilters || allowedFilters.includes('branch_codes') || isAdminUsers
  const canEmpFilter = !allowedFilters || allowedFilters.includes('emp_codes') || isAdminUsers
  const showScope =
    ((filterProfile === 'fullReceipt' || isCustomerDetail) && (canBranchFilter || canEmpFilter)) ||
    isAdminUsers
  const isNfoReport = reportSlug === 'nfo-report'
  const showIssuerScheme = (showScope && showIssuerSchemeFilters && !isAdminUsers) || (isNfoReport && showIssuerSchemeFilters)
  const issuerSchemeRequiresProduct = !isNfoReport && showIssuerSchemeFilters && !(productCategories || []).length
  const showDatesAndSearch = filterProfile !== 'minimal' && (!isAdminUsers || reportSlug === 'user-login')
  const completedOnly = includePending === false
  const canApply = true
  const productCategoryRows = React.useMemo(() => {
    const rows = [...RECEIPT_PRODUCT_CATEGORY_FILTER_OPTIONS]
    for (const v of productCategories || []) {
      if (v && !RECEIPT_PRODUCT_CATEGORY_KEYS.has(v)) {
        rows.push({ value: v, label: `${v} (custom)` })
      }
    }
    return rows
  }, [productCategories])

  // Transaction type options that vary by selected product
  const TXN_TYPE_OPTIONS_BY_PRODUCT = {
    MF: [
      { value: 'Lumpsum', label: 'Lumpsum' },
      { value: 'SIP', label: 'SIP' },
      { value: 'STP', label: 'STP' },
      { value: 'SWP', label: 'SWP' },
      { value: 'Switch Over', label: 'Switch Over' },
      { value: 'Redemption', label: 'Redemption' }
    ],
    FD: [
      { value: 'New FD', label: 'New FD' },
      { value: 'Renewal', label: 'Renewal' },
      { value: 'Premature Closure', label: 'Premature Closure' }
    ],
    GOVT_FD: [
      { value: 'New', label: 'New' },
      { value: 'Renewal', label: 'Renewal' }
    ],
    INS: [
      { value: 'New Policy', label: 'New Policy' },
      { value: 'Renewal', label: 'Renewal' },
      { value: 'Top Up', label: 'Top Up' }
    ],
    BOND: [
      { value: 'Purchase', label: 'Purchase' },
      { value: 'Redemption', label: 'Redemption' }
    ],
    NCD: [
      { value: 'Purchase', label: 'Purchase' },
      { value: 'Redemption', label: 'Redemption' }
    ],
    MISC: [
      { value: 'Service', label: 'Service' }
    ]
  }

  const txnTypeRows = React.useMemo(() => {
    const selected = productCategories || []
    if (selected.length === 0) {
      // No product selected — show union of all types (deduplicated by value)
      const seen = new Set()
      return Object.values(TXN_TYPE_OPTIONS_BY_PRODUCT).flat().filter((opt) => {
        if (seen.has(opt.value)) return false
        seen.add(opt.value)
        return true
      })
    }
    // Show intersection of types relevant to all selected products
    const seen = new Set()
    return selected.flatMap((p) => TXN_TYPE_OPTIONS_BY_PRODUCT[p] || []).filter((opt) => {
      if (seen.has(opt.value)) return false
      seen.add(opt.value)
      return true
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productCategories])

  return (
    <div className="rounded-2xl border border-[var(--dashboard-border)] bg-[var(--dashboard-card)]/80 backdrop-blur-sm p-4 sm:p-5 space-y-4">
      {filterProfile === 'minimal' && (
        <p className="text-sm text-[var(--dashboard-muted)]">
          This report loads a fixed snapshot from the server. Use refresh to reload.
        </p>
      )}

      {isCustomerDetail && (
        <div className="space-y-3">
          <div>
            <SectionLabel>Find customers</SectionLabel>
            <Input
              placeholder="Search name, PAN, mobile, or ID (min 2 characters)"
              value={customerSearch || ''}
              onChange={(e) => onChange({ customerSearch: e.target.value })}
              className="min-h-10"
            />
            <p className="mt-1 text-xs text-[var(--dashboard-muted)]">
              Type at least 2 characters — list updates automatically after Apply.
            </p>
          </div>
          <p className="text-xs text-[var(--dashboard-muted)]">
            Use branch or product filters to narrow the customer list. Select customers below, or run the report for all
            customers in selected branches / products.
          </p>
        </div>
      )}

      {showFundSearch && (
        <div>
          <SectionLabel>Search funds</SectionLabel>
          <Input
            placeholder="Filter by fund name"
            value={fundSearch || ''}
            onChange={(e) => onChange({ fundSearch: e.target.value })}
            className="min-h-10"
          />
        </div>
      )}

      {showDatesAndSearch && (
        <>
          <div>
            <SectionLabel>Date range</SectionLabel>

            {/* Single inline row: From → To → Date Basis → Preset pills */}
            <div className="flex flex-wrap items-end gap-2">
              {/* From */}
              <div className="flex flex-col">
                <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">From</label>
                <Input type="date" value={from} onChange={(e) => onChange({ from: e.target.value })} className="min-h-10" />
              </div>

              {/* arrow separator */}
              <span className="text-[var(--dashboard-muted)] text-sm pb-[10px]">→</span>

              {/* To */}
              <div className="flex flex-col">
                <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">To</label>
                <Input type="date" value={to} onChange={(e) => onChange({ to: e.target.value })} className="min-h-10" />
              </div>

              {/* Date Basis */}
              <div className="flex flex-col">
                <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Date basis</label>
                <Select value={dateBasis || dateBasisOptions[0]?.value || 'receipt'} onValueChange={(v) => onChange({ dateBasis: v })}>
                  <SelectTrigger className="min-h-10 min-w-[130px]">
                    <SelectValue placeholder="Receipt date" />
                  </SelectTrigger>
                  <SelectContent>
                    {dateBasisOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Quick Preset Pills — aligned to bottom of row */}
              <div className="flex flex-wrap items-end gap-1.5 pb-[1px]">
                {getAnalyticsDatePresets().map((preset) => {
                  const isActive = from === preset.from && to === preset.to
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChange({ from: preset.from, to: preset.to })}
                      className={`h-10 px-3 text-sm rounded-xl border font-normal transition-all whitespace-nowrap ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)] shadow-sm font-medium'
                          : 'border-[var(--dashboard-border)] bg-[var(--dashboard-bg)] text-[var(--dashboard-text)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {showScope && (
            <div>
              <SectionLabel>Scope</SectionLabel>
              <div className={`grid grid-cols-1 ${canBranchFilter && canEmpFilter ? 'sm:grid-cols-2' : ''} gap-3`}>
                {canBranchFilter && (
                <div>
                  <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Branches</label>
                  <SearchableMultiFilterDropdown
                    value={branchCodes || []}
                    options={branchOptions}
                    onChange={(branchCodes) => onChange({ branchCodes })}
                    filterOptions={filterBranchOptions}
                    formatOptionLabel={formatBranchOptionLabel}
                    placeholder="Search branches"
                    fallbackPlaceholder="Branch codes"
                    allLabel="All branches"
                    emptyLabel="No matching branch found."
                    metaKey="type"
                  />
                </div>
                )}
                {canEmpFilter && (
                <div>
                  <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Employees</label>
                  <SearchableMultiFilterDropdown
                    value={empCodes || []}
                    options={rmOptions}
                    onChange={(empCodes) => onChange({ empCodes })}
                    filterOptions={filterRmOptions}
                    formatOptionLabel={formatRmOptionLabel}
                    placeholder="Search employees"
                    fallbackPlaceholder="Emp codes"
                    allLabel="All employees"
                    emptyLabel="No matching employee found."
                    metaKey="email"
                  />
                </div>
                )}
                <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-start">
                  <div className="w-full sm:basis-[60%] min-w-0">
                    <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Products</label>
                    <ChipToggleMultiSelect
                      value={productCategories || []}
                      onChange={(productCategories) => onChange({ productCategories })}
                      options={productCategoryRows}
                      emptyLabel="No product categories configured."
                    />
                  </div>
                  {!isNfoReport && (
                    <div className="w-full sm:basis-[40%] shrink-0">
                      <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Transaction Type</label>
                      <SearchableMultiFilterDropdown
                        value={(txnTypes || []).map((t) => (t === 'Switch' ? 'Switch Over' : t))}
                        options={txnTypeRows}
                        onChange={(vals) => {
                          const validValues = new Set(txnTypeRows.map((r) => r.value))
                          const normalized = (vals || []).map((v) => (v === 'Switch' ? 'Switch Over' : v))
                          onChange({ txnTypes: normalized.filter((v) => validValues.has(v)) })
                        }}
                        filterOptions={(opts, q) => {
                          const lq = String(q || '').trim().toLowerCase()
                          return lq ? opts.filter((o) => o.label.toLowerCase().includes(lq)) : opts
                        }}
                        formatOptionLabel={(opt) => opt?.label || opt?.value || ''}
                        placeholder="Search transaction types"
                        fallbackPlaceholder="Transaction types"
                        allLabel="All transaction types"
                        emptyLabel="No matching transaction type."
                      />
                    </div>
                  )}
                </div>
                {showIssuerScheme && (
                  <div className="min-w-0">
                    <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">
                      {isNfoReport ? 'AMC' : 'Issuers'}
                    </label>
                    {issuerSchemeRequiresProduct ? (
                      <div className="text-xs text-[var(--dashboard-muted)]">Select a product to load issuers and schemes.</div>
                    ) : issuerLoading ? (
                      <div className="text-xs text-[var(--dashboard-muted)]">Loading {isNfoReport ? 'AMCs' : 'issuers'}…</div>
                    ) : (
                      <SearchableMultiFilterDropdown
                        value={issuerNames || []}
                        options={issuerOptions}
                        onChange={(issuerNames) => onChange({ issuerNames })}
                        filterOptions={filterIssuerOptions}
                        formatOptionLabel={formatIssuerOptionLabel}
                        placeholder={isNfoReport ? 'Search AMCs' : 'Search issuers'}
                        fallbackPlaceholder={isNfoReport ? 'AMC names' : 'Issuer names'}
                        allLabel={isNfoReport ? 'All AMCs' : 'All issuers'}
                        emptyLabel={isNfoReport ? 'No matching AMC found.' : 'No matching issuer found.'}
                        showValueBadge={false}
                        disabled={issuerSchemeRequiresProduct}
                      />
                    )}
                  </div>
                )}
                {showIssuerScheme && (
                  <div className="min-w-0">
                    <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">
                      {isNfoReport ? 'NFO Schemes' : 'Schemes'}
                    </label>
                    {issuerSchemeRequiresProduct ? (
                      <div className="text-xs text-[var(--dashboard-muted)]">Select a product to load issuers and schemes.</div>
                    ) : schemeLoading ? (
                      <div className="text-xs text-[var(--dashboard-muted)]">Loading schemes…</div>
                    ) : (
                      <SearchableMultiFilterDropdown
                        value={schemeNames || []}
                        options={schemeOptions}
                        onChange={(schemeNames) => onChange({ schemeNames })}
                        filterOptions={filterSchemeOptions}
                        formatOptionLabel={formatSchemeOptionLabel}
                        placeholder={isNfoReport ? 'Search NFO schemes' : 'Search schemes'}
                        fallbackPlaceholder={isNfoReport ? 'NFO scheme names' : 'Scheme names'}
                        allLabel={isNfoReport ? 'All NFO schemes' : 'All schemes'}
                        emptyLabel={isNfoReport ? 'No matching NFO scheme found.' : 'No matching scheme found.'}
                        showValueBadge={false}
                        disabled={issuerSchemeRequiresProduct}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {!isCustomerDetail && !isAdminUsers && (
          <div>
            <SectionLabel>Search</SectionLabel>
            <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
              <div className="flex-1 min-w-0">
                <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Investors</label>
                <InvestorMultiSelect
                  value={investorIds || []}
                  onChange={(investorIds) => onChange({ investorIds, search: '' })}
                  token={token}
                />
              </div>
              {showGroupBy && (
                <div className="w-full sm:w-48 shrink-0">
                  <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Group by</label>
                  <Select value={groupBy || 'none'} onValueChange={(v) => onChange({ groupBy: v === 'none' ? '' : v })}>
                    <SelectTrigger className="min-h-10">
                      <SelectValue placeholder="Detail rows" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Detail rows</SelectItem>
                      <SelectItem value="product">Product</SelectItem>
                      <SelectItem value="amc">AMC / Issuer</SelectItem>
                      <SelectItem value="branch">Branch</SelectItem>
                      <SelectItem value="rm">RM</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>
          )}
        </>
      )}

      {isAdminUsers && (
        <>
          <div>
            <SectionLabel>Search users</SectionLabel>
            <Input
              placeholder="Search name, employee code, or email"
              value={search || ''}
              onChange={(e) => onChange({ search: e.target.value })}
              className="min-h-10"
            />
          </div>
          {showScope && (
            <div>
              <SectionLabel>Scope</SectionLabel>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Branches</label>
                  <SearchableMultiFilterDropdown
                    value={branchCodes || []}
                    options={branchOptions}
                    onChange={(branchCodes) => onChange({ branchCodes })}
                    filterOptions={filterBranchOptions}
                    formatOptionLabel={formatBranchOptionLabel}
                    placeholder="Search branches"
                    fallbackPlaceholder="Branch codes"
                    allLabel="All branches"
                    emptyLabel="No matching branch found."
                    metaKey="type"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--dashboard-muted)] mb-1">Employees</label>
                  <SearchableMultiFilterDropdown
                    value={empCodes || []}
                    options={rmOptions}
                    onChange={(empCodes) => onChange({ empCodes })}
                    filterOptions={filterRmOptions}
                    formatOptionLabel={formatRmOptionLabel}
                    placeholder="Search employees"
                    fallbackPlaceholder="Emp codes"
                    allLabel="All employees"
                    emptyLabel="No matching employee found."
                    metaKey="email"
                  />
                </div>
              </div>
            </div>
          )}
          <div>
            <SectionLabel>Roles</SectionLabel>
            <ChipToggleMultiSelect
              value={roleFilters || []}
              onChange={(roleFilters) => onChange({ roleFilters })}
              options={USER_ROLE_FILTER_OPTIONS}
              emptyLabel="No roles configured."
            />
          </div>
          <div>
            <SectionLabel>Options</SectionLabel>
            <div className="grid gap-3 md:grid-cols-2">
              {reportSlug === 'user-role-access' && (
                <div className="flex items-center gap-3">
                  <Switch
                    id="active-only"
                    checked={!!activeOnly}
                    onCheckedChange={(checked) => onChange({ activeOnly: checked })}
                  />
                  <label htmlFor="active-only" className="text-sm font-medium text-[var(--dashboard-text)] cursor-pointer">
                    Active users only
                  </label>
                </div>
              )}
              {reportSlug === 'user-login' && (
                <div className="flex items-center gap-3">
                  <Switch
                    id="include-impersonation"
                    checked={!!includeImpersonation}
                    onCheckedChange={(checked) => onChange({ includeImpersonation: checked })}
                  />
                  <label htmlFor="include-impersonation" className="text-sm font-medium text-[var(--dashboard-text)] cursor-pointer">
                    Include impersonation logins
                  </label>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {showErrorTypeFilter && (
        <div>
          <SectionLabel>Error types</SectionLabel>
          <ChipToggleMultiSelect
            value={errorTypes || []}
            onChange={(next) => onChange({ errorTypes: next })}
            options={RECEIPT_ERROR_TYPE_OPTIONS}
            emptyLabel="No error types configured."
          />
          <p className="mt-2 text-xs text-[var(--dashboard-muted)]">
            Leave empty to show all error types. Select one or more to narrow the report.
          </p>
        </div>
      )}

      {showIncludePending && showScope && (
        <div>
          <SectionLabel>Options</SectionLabel>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="flex items-center gap-3">
              <Switch
                id="completed-only"
                checked={completedOnly}
                onCheckedChange={(checked) => onChange({ includePending: !checked })}
              />
              <label htmlFor="completed-only" className="text-sm font-medium text-[var(--dashboard-text)] cursor-pointer">
                Completed receipts only
              </label>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="hide-cc" checked={!!hideCc} onCheckedChange={(checked) => onChange({ hideCc: checked })} />
              <label htmlFor="hide-cc" className="text-sm font-medium text-[var(--dashboard-text)] cursor-pointer">
                Hide CC
              </label>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="hide-si" checked={!!hideSi} onCheckedChange={(checked) => onChange({ hideSi: checked })} />
              <label htmlFor="hide-si" className="text-sm font-medium text-[var(--dashboard-text)] cursor-pointer">
                Hide SI
              </label>
            </div>
          </div>
          <p className="mt-2 text-xs text-[var(--dashboard-muted)]">
            Hide CC/SI affects on-screen reports and downloaded CSV/Excel files.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--dashboard-border)]/60">
        <Button type="button" onClick={onApply}>
          {filterProfile === 'minimal' ? 'Refresh' : isCustomerDetail ? 'Apply filters & load customers' : 'Apply filters'}
        </Button>
        {onReset && (
          <Button type="button" variant="secondary" onClick={onReset}>
            Reset
          </Button>
        )}
        {showDatesAndSearch && appliedFrom && appliedTo && (
          <p className="text-xs text-[var(--dashboard-muted)] ml-auto">
            Active period:{' '}
            <span className="font-medium text-[var(--dashboard-text)] tabular-nums">
              {appliedFrom} → {appliedTo}
            </span>
            {appliedDateBasis ? (
              <span className="text-[var(--dashboard-muted)]">
                {' '}
                ({dateBasisOptions.find((o) => o.value === appliedDateBasis)?.label || appliedDateBasis})
              </span>
            ) : null}
          </p>
        )}
      </div>
    </div>
  )
}
