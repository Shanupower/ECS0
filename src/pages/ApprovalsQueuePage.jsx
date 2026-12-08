import React, { useEffect, useMemo, useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiCheckCircle,
  FiClock,
  FiRefreshCw,
  FiShield,
  FiSearch,
  FiAlertCircle,
  FiExternalLink,
  FiUser,
  FiBarChart2,
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight,
  FiFilter
} from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useAppConfig } from '../context/AppConfigContext'
import { api } from '../api'
import { Card, Button, Badge, EmptyState, Skeleton } from '../components/ui'
import DatePickerInput from '../components/ui/DatePickerInput.jsx'
import { canAccessSystemSettings } from '../constants/system-settings-access.js'

function formatAmount(value) {
  if (value == null || value === '') return '—'
  const n = Number(value)
  if (!Number.isFinite(n)) return '—'
  return `₹${n.toLocaleString('en-IN')}`
}

function formatDateForInput(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function ApprovalsQueuePage() {
  const { token, user } = useAuth()
  const cfg = useAppConfig()
  const navigate = useNavigate()
  const approvalFlagOn = !!cfg?.feature_flags?.receipts_approval_v2
  const isAdmin = user?.role === 'admin'
  const currentYear = new Date().getFullYear()

  const [tasks, setTasks] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [summary, setSummary] = useState(null)
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [showAllTeams, setShowAllTeams] = useState(isAdmin)
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [dateRange, setDateRange] = useState({
    from: `${currentYear}-01-01`,
    to: `${currentYear}-12-31`
  })

  const datePresets = useMemo(() => [
    {
      label: 'This month',
      getValue: () => {
        const d = new Date()
        return {
          from: formatDateForInput(new Date(d.getFullYear(), d.getMonth(), 1)),
          to: formatDateForInput(new Date(d.getFullYear(), d.getMonth() + 1, 0))
        }
      }
    },
    {
      label: 'Last month',
      getValue: () => {
        const d = new Date()
        return {
          from: formatDateForInput(new Date(d.getFullYear(), d.getMonth() - 1, 1)),
          to: formatDateForInput(new Date(d.getFullYear(), d.getMonth(), 0))
        }
      }
    },
    {
      label: 'This quarter',
      getValue: () => {
        const d = new Date()
        const qStartMonth = Math.floor(d.getMonth() / 3) * 3
        return {
          from: formatDateForInput(new Date(d.getFullYear(), qStartMonth, 1)),
          to: formatDateForInput(new Date(d.getFullYear(), qStartMonth + 3, 0))
        }
      }
    },
    {
      label: 'Last 6 months',
      getValue: () => {
        const today = new Date()
        const d = new Date(today)
        d.setMonth(d.getMonth() - 6)
        return { from: formatDateForInput(d), to: formatDateForInput(today) }
      }
    },
    {
      label: 'YTD',
      getValue: () => ({ from: `${currentYear}-01-01`, to: `${currentYear}-12-31` })
    }
  ], [currentYear])

  const myId = user?.id ?? user?._key ?? user?.sub ?? null
  const myEmp = user?.emp_code ?? null
  const isAssignedToMe = (t) =>
    (myId != null && String(t.assignee_id) === String(myId)) ||
    (myEmp && t.assignee_emp_code && t.assignee_emp_code === myEmp)

  const myTeamIds = useMemo(() => {
    if (myId == null) return new Set()
    const ids = new Set()
    for (const t of teams) {
      const memberIds = Array.isArray(t.member_ids)
        ? t.member_ids
        : (Array.isArray(t.members) ? t.members.map(m => m?.id) : [])
      const lead = t.lead_user_id ?? t.lead?.id ?? null
      const teamKey = String(t.id || t._key)
      if (memberIds.some(mid => String(mid) === String(myId))) ids.add(teamKey)
      else if (lead != null && String(lead) === String(myId)) ids.add(teamKey)
    }
    return ids
  }, [teams, myId])

  const visibleTeams = useMemo(
    () => (isAdmin ? teams : teams.filter((t) => myTeamIds.has(String(t.id || t._key)))),
    [isAdmin, teams, myTeamIds]
  )

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const queryParams = {
        from: dateRange.from,
        to: dateRange.to,
        page,
        pageSize,
        status: statusFilter || undefined,
        team_id: selectedTeamId || (isAdmin && showAllTeams ? 'all' : undefined)
      }

      const [queueRes, summaryRes, teamsList] = await Promise.all([
        api.getApprovalsQueue(token, queryParams),
        api.getApprovalsSummary(token, { from: dateRange.from, to: dateRange.to }).catch(() => null),
        api.listTeams(token).catch(() => [])
      ])

      const items = Array.isArray(queueRes?.items) ? queueRes.items : []
      setTasks(items)
      setTotalCount(queueRes?.total ?? items.length)
      setSummary(summaryRes)
      setTeams(Array.isArray(teamsList) ? teamsList : [])
    } catch (err) {
      setError(err.message || 'Failed to load approvals queue')
    } finally {
      setLoading(false)
    }
  }, [token, dateRange.from, dateRange.to, page, pageSize, statusFilter, selectedTeamId, isAdmin, showAllTeams])

  useEffect(() => {
    load()
  }, [load])

  const filteredTasks = useMemo(() => {
    if (!search.trim()) return tasks
    const q = search.trim().toLowerCase()
    return tasks.filter((t) =>
      t.title?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q) ||
      t.receipt_id?.toLowerCase().includes(q) ||
      t.receipt_no?.toLowerCase().includes(q) ||
      t.scheme_name?.toLowerCase().includes(q) ||
      t.branch_name?.toLowerCase().includes(q)
    )
  }, [tasks, search])

  const teamById = useMemo(() => {
    const map = {}
    for (const t of teams) map[String(t.id || t._key)] = t
    return map
  }, [teams])

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const statusCards = summary?.status_cards || {}
  const completedCount = statusCards.completed_in_range ?? 0

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== page) {
      setPage(newPage)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleFilterReset = () => {
    setSelectedTeamId('')
    setStatusFilter('')
    setSearch('')
    setPage(1)
  }

  if (!approvalFlagOn) {
    const canOpenSettings = canAccessSystemSettings(user)
    return (
      <div className="max-w-3xl mx-auto">
        <EmptyState
          icon={<FiShield className="mx-auto h-12 w-12" />}
          title="Approval workflow is disabled"
          message="Ask an administrator to configure the intake team and enable the feature flag in System Settings."
          primaryAction={canOpenSettings
            ? <Button variant="secondary" onClick={() => navigate('/settings')}>Open system settings</Button>
            : undefined}
        />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <FiCheckCircle /> Approvals queue
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Manage and process pending receipt approvals across all stages.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" icon={<FiRefreshCw />} onClick={load}>Refresh</Button>
        </div>
      </div>

      {/* Date Filter Card - Unified Equal Spacing Layout */}
      <Card padding="none" className="p-3.5 sm:px-5 sm:py-3.5">
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 w-full">
          {/* From Date */}
          <div className="flex items-center gap-2 shrink-0">
            <label className="text-base font-normal text-[var(--text-primary)] shrink-0">From</label>
            <div className="w-40 sm:w-44">
              <DatePickerInput
                value={dateRange.from}
                onChange={(v) => { setDateRange((prev) => ({ ...prev, from: v })); setPage(1); }}
                className="w-full"
                inputClassName="w-full rounded-xl border bg-[var(--card-bg-opaque)] px-3.5 py-2 text-base font-normal text-[var(--text-primary)] outline-none transition-colors border-[var(--stroke)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)] shadow-sm"
              />
            </div>
          </div>

          {/* To Date */}
          <div className="flex items-center gap-2 shrink-0">
            <label className="text-base font-normal text-[var(--text-primary)] shrink-0">To</label>
            <div className="w-40 sm:w-44">
              <DatePickerInput
                value={dateRange.to}
                onChange={(v) => { setDateRange((prev) => ({ ...prev, to: v })); setPage(1); }}
                className="w-full"
                inputClassName="w-full rounded-xl border bg-[var(--card-bg-opaque)] px-3.5 py-2 text-base font-normal text-[var(--text-primary)] outline-none transition-colors border-[var(--stroke)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--ring)] shadow-sm"
              />
            </div>
          </div>

          {/* Preset Buttons - flex-1 to fill full card width seamlessly */}
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {datePresets.map((preset) => {
              const pVal = preset.getValue()
              const isActive = dateRange.from === pVal.from && dateRange.to === pVal.to
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => { setDateRange(pVal); setPage(1); }}
                  className={`flex-1 min-w-0 text-center px-3 py-2 text-base font-normal rounded-xl transition-colors whitespace-nowrap border ${
                    isActive
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                      : 'border-[var(--stroke)] bg-[var(--card-bg-opaque)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </div>
      </Card>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { key: '', label: 'Pending', value: statusCards.pending_on_my_teams ?? totalCount, tone: 'open', isFilter: true },
          { key: 'overdue', label: 'Overdue', value: statusCards.overdue ?? 0, tone: 'in_progress', isFilter: true },
          { key: 'in_review', label: 'In Review', value: statusCards.in_review ?? 0, tone: 'resolved', isFilter: true },
          { key: 'completed', label: 'Completed ', value: completedCount, tone: 'resolved', isFilter: false }
        ].map((card) => (
          <Card
            key={card.key || 'all'}
            padding="md"
            className={`transition-all ${card.isFilter ? 'cursor-pointer' : 'cursor-default'} ${card.isFilter && statusFilter === card.key ? 'ring-2 ring-[var(--accent)] bg-[var(--accent)]/5' : 'hover:bg-[var(--card-hover)]'}`}
            onClick={() => {
              if (!card.isFilter) return
              setStatusFilter(statusFilter === card.key ? '' : card.key)
              setPage(1)
            }}
          >
            <div className="flex items-center justify-between">
              <div className="text-xs text-[var(--text-secondary)]">{card.label}</div>

            </div>
            <div className="text-2xl font-bold text-[var(--text-primary)] mt-1">{card.value}</div>
          </Card>
        ))}
      </div>

      {/* Team Workload Table */}
      {Array.isArray(summary?.by_team) && summary.by_team.length > 0 && (
        <Card padding="md">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <FiBarChart2 className="w-4 h-4" /> Team workload
            </h2>
            {selectedTeamId && (
              <button
                onClick={() => { setSelectedTeamId(''); setPage(1); }}
                className="text-xs text-[var(--accent)] hover:underline flex items-center gap-1"
              >
                Clear team filter
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--text-secondary)] border-b border-[var(--stroke)]">
                  <th className="py-2 pr-4">Team</th>
                  <th className="py-2 pr-4 text-right">Open</th>
                  <th className="py-2 pr-4 text-right">Overdue</th>
                  <th className="py-2 pr-4">Oldest pending</th>
                  <th className="py-2 text-right">Avg age</th>
                </tr>
              </thead>
              <tbody>
                {summary.by_team.map((row) => {
                  const isSelected = selectedTeamId === String(row.team_id)
                  return (
                    <tr
                      key={row.team_id}
                      onClick={() => {
                        setSelectedTeamId(isSelected ? '' : String(row.team_id))
                        setPage(1)
                      }}
                      className={`border-b border-[var(--stroke)] last:border-0 cursor-pointer transition-colors ${
                        isSelected ? 'bg-[var(--accent)]/10 font-medium' : 'hover:bg-[var(--card-hover)]'
                      }`}
                    >
                      <td className="py-2.5 pr-4 text-[var(--text-primary)] flex items-center gap-2">
                        {row.team_name}
                        {isSelected && <Badge value="open" label="Filtered" />}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-semibold text-[var(--text-primary)]">{row.open_approvals}</td>
                      <td className="py-2.5 pr-4 text-right">{row.overdue > 0 ? <span className="text-[var(--error)] font-medium">{row.overdue}</span> : 0}</td>
                      <td className="py-2.5 pr-4 text-[var(--text-secondary)]">{row.oldest_pending ? new Date(row.oldest_pending).toLocaleDateString() : '—'}</td>
                      <td className="py-2.5 text-right text-[var(--text-secondary)]">{row.avg_age_days}d</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Filter and Search Bar */}
      <Card padding="sm">
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
          <div className="relative flex-1 min-w-0">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] w-4 h-4" />
            <input
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-[var(--stroke)] bg-[var(--card-bg-opaque)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
              placeholder="Search receipts, schemes, branches…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-nowrap">
            {/* Team Dropdown Filter — admins see all teams; members only see their own approval team(s) */}
            {(isAdmin || visibleTeams.length > 0) && (
              <select
                value={selectedTeamId}
                onChange={(e) => { setSelectedTeamId(e.target.value); setPage(1); }}
                aria-label="Filter by Team"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--stroke)] bg-[var(--card-bg-opaque)] text-xs sm:text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] cursor-pointer whitespace-nowrap"
              >
                {isAdmin ? (
                  <>
                    <option value="">All Teams</option>
                    {visibleTeams.map((t) => (
                      <option key={t.id || t._key} value={String(t.id || t._key)}>
                        {t.name}
                      </option>
                    ))}
                  </>
                ) : visibleTeams.length === 1 ? (
                  <option value="">{visibleTeams[0].name}</option>
                ) : (
                  <>
                    <option value="">All My Teams</option>
                    {visibleTeams.map((t) => (
                      <option key={t.id || t._key} value={String(t.id || t._key)}>
                        {t.name}
                      </option>
                    ))}
                  </>
                )}
              </select>
            )}

            {(selectedTeamId || statusFilter || search) && (
              <Button variant="secondary" size="sm" onClick={handleFilterReset} className="shrink-0">
                Reset
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 p-3 rounded-card border border-[var(--error)]/40 bg-[var(--error)]/10 text-[var(--error)] text-sm">
          <FiAlertCircle /> {error}
        </div>
      )}

      {/* Tasks Queue List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-card" />)}
        </div>
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          icon={<FiCheckCircle className="mx-auto h-12 w-12" />}
          title="All caught up"
          message={isAdmin && showAllTeams
            ? 'No open approvals matching your filters right now.'
            : 'No open approvals on your assigned teams.'}
        />
      ) : (
        <div className="space-y-2">
          {filteredTasks.map((task) => {
            const team = task.team_id ? teamById[String(task.team_id)] : null
            const overdue = task.due_date && new Date(task.due_date).getTime() < Date.now()
            const mine = isAssignedToMe(task)
            const receiptLabel = task.receipt_no || task.receipt_id
            return (
              <Card
                key={task._key || task.id}
                padding="md"
                className="flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-[var(--card-hover)] transition-colors cursor-pointer"
                onClick={() => task.receipt_id && navigate(`/receipts/${task.receipt_id}`)}
                role="button"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-[var(--text-primary)] truncate">
                      {task.title || `Approval task #${task._key}`}
                    </h3>
                    {team && <Badge value="open" label={team.name} />}
                    {mine && (
                      <Badge
                        value="resolved"
                        label={
                          <span className="inline-flex items-center gap-1">
                            <FiUser className="w-3 h-3" /> Assigned to you
                          </span>
                        }
                      />
                    )}
                    {overdue && <Badge value="in_progress" label="Overdue" />}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2 text-sm">
                    <div>
                      <span className="text-[var(--text-secondary)]">Scheme: </span>
                      <span className="font-medium text-[var(--text-primary)]">{task.scheme_name || '—'}</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)]">Amount: </span>
                      <span className="font-medium text-[var(--text-primary)]">{formatAmount(task.amount)}</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)]">Branch: </span>
                      <span className="font-medium text-[var(--text-primary)]">{task.branch_name || task.branch || '—'}</span>
                    </div>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                    {task.receipt_date && (
                      <span>
                        Receipt Date: <b className="text-[var(--text-primary)]">{task.receipt_date}</b>
                      </span>
                    )}
                    {task.due_date && (
                      <span className="flex items-center gap-1">
                        <FiClock /> Due {new Date(task.due_date).toLocaleDateString()}
                      </span>
                    )}
                    {receiptLabel && (
                      <span>
                        Receipt: <b className="text-[var(--text-primary)]">{receiptLabel}</b>
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {task.receipt_id && (
                    <Link
                      to={`/receipts/${task.receipt_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-sm text-[var(--accent)] hover:underline"
                    >
                      Open receipt <FiExternalLink />
                    </Link>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {!loading && totalCount > 0 && (
        <Card padding="sm" className="flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <div className="text-[var(--text-secondary)] text-xs sm:text-sm">
            Showing <b className="text-[var(--text-primary)]">{Math.min((page - 1) * pageSize + 1, totalCount)}</b> to{' '}
            <b className="text-[var(--text-primary)]">{Math.min(page * pageSize, totalCount)}</b> of{' '}
            <b className="text-[var(--text-primary)]">{totalCount}</b>
          </div>

          <div className="flex items-center gap-2">
            {/* Page Size Selector */}
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              aria-label="Items per page"
              className="px-2 py-1 rounded-lg border border-[var(--stroke)] bg-[var(--card-bg-opaque)] text-xs sm:text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)] cursor-pointer"
            >
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={200}>200</option>
            </select>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(1)}
                disabled={page === 1}
                aria-label="First page"
                className="p-1.5 rounded-lg border border-[var(--stroke)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronsLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 1}
                aria-label="Previous page"
                className="p-1.5 rounded-lg border border-[var(--stroke)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-2.5 py-1 text-xs sm:text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">
                Page {page} of {totalPages}
              </span>

              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages}
                aria-label="Next page"
                className="p-1.5 rounded-lg border border-[var(--stroke)] text-[var(--text-secondary)] hover:bg-[var(--card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
              <button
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
      )}
    </div>
  )
}

