import React, { useState, useEffect } from 'react'
import {
  FiPlus,
  FiEdit,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiSearch,
  FiInfo,
  FiSliders,
  FiX,
  FiDownload,
  FiUpload,
  FiFileText,
  FiAlertCircle
} from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { api } from '../api'
import { Modal } from '../components/ui/Modal'

export const MAIN_CATEGORIES = [
  { value: 'MF', shortLabel: 'MF', label: 'Mutual Funds (MF)' },
  { value: 'FD', shortLabel: 'FD', label: 'Fixed Deposit (FD)' },
  { value: 'GOVT_FD', shortLabel: 'Govt FD', label: 'Govt / Post Office Schemes' },
  { value: 'BOND', shortLabel: 'Bonds', label: 'Bonds' },
  { value: 'NCD', shortLabel: 'NCDs', label: 'NCDs' },
  { value: 'INS', shortLabel: 'Insurance', label: 'Insurance' },
  { value: 'MISC', shortLabel: 'Misc', label: 'Misc Services' }
]

export const MF_SUB_CATEGORIES = [
  { value: 'MF', shortLabel: 'MF', label: 'Mutual Funds (MF)' },
  { value: 'SIF', shortLabel: 'SIF', label: 'SIF' },
  { value: 'PMS', shortLabel: 'PMS', label: 'PMS' },
  { value: 'AIF', shortLabel: 'AIF', label: 'AIF' },
  { value: 'GIFT_CITY_FUNDS', shortLabel: 'GIFT CITY FUNDS', label: 'GIFT City Funds' }
]

export const INS_SUB_CATEGORIES = [
  { value: 'INS_LIFE', label: 'Life Insurance' },
  { value: 'INS_HEALTH', label: 'Health Insurance' },
  { value: 'INS_GENERAL', label: 'General Insurance' }
]

export const CATEGORIES = MAIN_CATEGORIES

export function getCategoryDisplayBadge(category) {
  const cat = String(category || '').toUpperCase()
  switch (cat) {
    case 'MF':
      return { label: 'MF', color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20' }
    case 'SIF':
      return { label: 'SIF', color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20' }
    case 'PMS':
      return { label: 'PMS', color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20' }
    case 'AIF':
      return { label: 'AIF', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' }
    case 'GIFT_CITY_FUNDS':
      return { label: 'GIFT CITY', color: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20' }
    case 'FD':
      return { label: 'FD', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' }
    case 'GOVT_FD':
      return { label: 'GOVT FD', color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20' }
    case 'BOND':
      return { label: 'BOND', color: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20' }
    case 'NCD':
      return { label: 'NCD', color: 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20' }
    case 'INS':
      return { label: 'INS', color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' }
    case 'INS_LIFE':
      return { label: 'LIFE INS', color: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-500/20' }
    case 'INS_HEALTH':
      return { label: 'HEALTH INS', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' }
    case 'INS_GENERAL':
      return { label: 'GEN INS', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' }
    case 'MISC':
      return { label: 'MISC', color: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border border-slate-500/20' }
    case '*':
      return { label: 'ALL', color: 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border border-gray-500/20' }
    default:
      return { label: cat, color: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20' }
  }
}

export function getApplicableTxnTypes(category) {
  const cat = String(category || '').toUpperCase()
  const allOption = { value: '*', label: 'All Types (*)' }

  if (cat === 'MF') {
    return [
      allOption,
      { value: 'SIP', label: 'SIP' },
      { value: 'LUMPSUM', label: 'Lumpsum' },
      { value: 'STP', label: 'STP (Systematic Transfer Plan)' },
      { value: 'SWITCH_OVER', label: 'Switch Over' },
      { value: 'SWP', label: 'SWP' }
    ]
  }
  if (cat === 'SIF' || cat === 'PMS' || cat === 'AIF' || cat === 'GIFT_CITY_FUNDS') {
    return [
      allOption,
      { value: 'LUMPSUM', label: 'Lumpsum' },
      { value: 'SIP', label: 'SIP' },
      { value: 'STP', label: 'STP' },
      { value: 'SWITCH_OVER', label: 'Switch Over' }
    ]
  }
  if (cat === 'FD' || cat === 'GOVT_FD' || cat === 'INS' || cat === 'INS_LIFE' || cat === 'INS_HEALTH' || cat === 'INS_GENERAL') {
    return [
      allOption,
      { value: 'FRESH', label: 'Fresh' },
      { value: 'RENEWAL', label: 'Renewal' },
      { value: 'SINGLE_PREMIUM', label: 'Single Premium' }
    ]
  }
  if (cat === 'BOND' || cat === 'NCD') {
    return [
      allOption,
      { value: 'FRESH', label: 'Fresh' },
      { value: 'RENEWAL', label: 'Renewal' },
      { value: 'SECONDARY', label: 'Secondary Market' }
    ]
  }
  if (cat === 'MISC') {
    return [
      allOption,
      { value: 'FRESH', label: 'Fresh' },
      { value: 'ONE_TIME', label: 'One-Time' }
    ]
  }
  return [
    allOption,
    { value: 'SIP', label: 'SIP' },
    { value: 'LUMPSUM', label: 'Lumpsum' },
    { value: 'STP', label: 'STP' },
    { value: 'SWITCH_OVER', label: 'Switch Over' },
    { value: 'FRESH', label: 'Fresh' },
    { value: 'RENEWAL', label: 'Renewal' }
  ]
}

export function CCSIRulesView() {
  const { token } = useAuth()
  const [rules, setRules] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState('MF')
  const [searchQuery, setSearchQuery] = useState('')

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRule, setEditingRule] = useState(null)
  const [formMainCategory, setFormMainCategory] = useState('MF')
  const [formData, setFormData] = useState({
    category: 'MF',
    txn_type: 'SIP',
    cc_type: 'percentage',
    cc_value: '',
    si_type: 'percentage',
    si_value: '',
    stp_base: 'corpus',
    min_amount: '',
    max_amount: '',
    effective_from: '',
    effective_to: '',
    is_active: true,
    description: ''
  })
  const [saving, setSaving] = useState(false)

  // Tester modal
  const [isTesterOpen, setIsTesterOpen] = useState(false)
  const [testMainCategory, setTestMainCategory] = useState('MF')
  const [testPayload, setTestPayload] = useState({
    category: 'MF',
    txn_type: 'SIP',
    amount: '',
    stp_amount: '',
    stp_original_amount: '',
    switch_value: '',
    period_installments: '',
    stp_base: '',
    scheme_code: '',
    source_scheme_code: '',
    target_scheme_code: '',
    date: new Date().toISOString().slice(0, 10)
  })
  const [testResult, setTestResult] = useState(null)
  const [evaluating, setEvaluating] = useState(false)

  // Import / Export state
  const [exporting, setExporting] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [importing, setImporting] = useState(false)
  const [importFile, setImportFile] = useState(null)
  const [importResult, setImportResult] = useState(null)
  const [parsedImportRules, setParsedImportRules] = useState([])
  const [importErrors, setImportErrors] = useState([])
  const [replaceAll, setReplaceAll] = useState(false)

  const loadRules = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await api.getCCSIRules(token, {
        category: selectedCategory === 'ALL' ? undefined : selectedCategory,
        include_inactive: 'true'
      })
      setRules(res.rules || [])
    } catch (err) {
      setError(err.message || 'Failed to load rules')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) loadRules()
  }, [token, selectedCategory])

  const handleOpenCreateModal = () => {
    setEditingRule(null)
    const initMain = selectedCategory === 'ALL' ? 'MF' : selectedCategory
    let initSub = initMain === 'INS' ? 'INS_LIFE' : initMain
    setFormMainCategory(initMain)
    setFormData({
      category: initSub,
      txn_type: initMain === 'MF' ? 'SIP' : 'FRESH',
      cc_type: 'percentage',
      cc_value: '',
      si_type: 'percentage',
      si_value: '',
      stp_base: 'corpus',
      min_amount: '0',
      max_amount: '',
      effective_from: '',
      effective_to: '',
      is_active: true,
      description: ''
    })
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (rule) => {
    setEditingRule(rule)
    const catUpper = String(rule.category || 'MF').toUpperCase()
    const isMfChild = ['MF', 'SIF', 'PMS', 'AIF', 'GIFT_CITY_FUNDS'].includes(catUpper)
    const isInsChild = ['INS', 'INS_LIFE', 'INS_HEALTH', 'INS_GENERAL'].includes(catUpper)
    setFormMainCategory(isMfChild ? 'MF' : isInsChild ? 'INS' : catUpper)
    const isSchemeCc = (rule.cc_type === 'scheme' || rule.cc_type === 'scheme_differential')
    const isSchemeSi = (rule.si_type === 'scheme' || rule.si_type === 'scheme_differential')
    setFormData({
      category: catUpper,
      txn_type: rule.txn_type || (isMfChild ? 'SIP' : 'FRESH'),
      cc_type: rule.cc_type || 'percentage',
      cc_value: isSchemeCc && (rule.cc_value == null || Number(rule.cc_value) === 0) ? '' : String(rule.cc_value ?? 0),
      si_type: rule.si_type || 'percentage',
      si_value: isSchemeSi && (rule.si_value == null || Number(rule.si_value) === 0) ? '' : String(rule.si_value ?? 0),
      stp_base: rule.stp_base || 'corpus',
      min_amount: String(rule.min_amount ?? 0),
      max_amount: rule.max_amount != null ? String(rule.max_amount) : '',
      effective_from: rule.effective_from || '',
      effective_to: rule.effective_to || '',
      is_active: rule.is_active !== false,
      description: rule.description || ''
    })
    setIsModalOpen(true)
  }

  const handleSaveRule = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editingRule) {
        await api.updateCCSIRule(token, editingRule._key, formData)
      } else {
        await api.createCCSIRule(token, formData)
      }
      setIsModalOpen(false)
      loadRules()
    } catch (err) {
      alert(err.message || 'Failed to save rule')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRule = async (id) => {
    if (!window.confirm('Are you sure you want to delete this rule?')) return
    try {
      await api.deleteCCSIRule(token, id)
      loadRules()
    } catch (err) {
      alert(err.message || 'Failed to delete rule')
    }
  }

  const handleRunTest = async () => {
    setEvaluating(true)
    setTestResult(null)
    try {
      const res = await api.evaluateCCSIRule(token, testPayload)
      setTestResult(res)
    } catch (err) {
      alert(err.message || 'Failed to evaluate test payload')
    } finally {
      setEvaluating(false)
    }
  }

  // Export rules to CSV
  const handleExportRules = async () => {
    setExporting(true)
    try {
      // Fetch all rules across all categories to truly export all
      const res = await api.getCCSIRules(token, { include_inactive: 'true' })
      const exportRulesList = res.rules && res.rules.length > 0 ? res.rules : rules
      if (!exportRulesList || exportRulesList.length === 0) {
        alert('No rules available to export.')
        return
      }
      const headers = [
        'Category',
        'Transaction Type',
        'CC Type',
        'CC Value',
        'SI Type',
        'SI Value',
        'STP Base',
        'Min Amount',
        'Max Amount',
        'Status',
        'Description'
      ]
      const rows = exportRulesList.map(r => [
        `"${r.category || 'MF'}"`,
        `"${r.txn_type || '*'}"`,
        `"${r.cc_type || 'percentage'}"`,
        r.cc_value ?? 0,
        `"${r.si_type || 'percentage'}"`,
        r.si_value ?? 0,
        `"${r.stp_base || 'corpus'}"`,
        r.min_amount ?? 0,
        r.max_amount != null && r.max_amount !== '' ? r.max_amount : '',
        r.is_active !== false ? 'Active' : 'Inactive',
        `"${(r.description || '').replace(/"/g, '""')}"`
      ])
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `cc_si_rules_export_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      alert('Failed to export rules: ' + (err.message || String(err)))
    } finally {
      setExporting(false)
    }
  }

  // Download Sample CSV Template
  const handleDownloadTemplate = () => {
    const headers = [
      'Category',
      'Transaction Type',
      'CC Type',
      'CC Value',
      'SI Type',
      'SI Value',
      'STP Base',
      'Min Amount',
      'Max Amount',
      'Status',
      'Description'
    ]
    const sampleRows = [
      ['MF', 'SIP', 'percentage', '100', 'percentage', '0.5', 'corpus', '0', '', 'Active', 'Standard Mutual Fund SIP Rule'],
      ['MF', 'LUMPSUM', 'percentage', '100', 'percentage', '0.5', 'corpus', '0', '', 'Active', 'Standard Mutual Fund Lumpsum Rule'],
      ['MF', 'STP', 'percentage', '100', 'percentage', '0.5', 'corpus', '0', '', 'Active', 'STP Original Amount Rule'],
      ['MF', 'SWITCH_OVER', 'percentage', '100', 'percentage', '0.5', 'corpus', '0', '', 'Active', 'Mutual Fund Switch Over Rule'],
      ['INS_LIFE', 'FRESH', 'percentage', '100', 'percentage', '0.5', 'corpus', '0', '', 'Active', 'Life Insurance Fresh Policy'],
      ['FD', '*', 'percentage', '100', 'percentage', '0.5', 'corpus', '0', '', 'Active', 'Fixed Deposit Standard Rule']
    ]
    const csv = [headers.join(','), ...sampleRows.map(r => r.map(c => `"${c}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'cc_si_rules_template.csv'
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  // Parse CSV File for Import
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImportFile(file)
    setImportResult(null)
    setImportErrors([])
    setParsedImportRules([])

    const reader = new FileReader()
    reader.onload = (evt) => {
      try {
        const text = evt.target.result
        // Clean helper functions
        const cleanNumber = (val, defaultVal = 0) => {
          if (val === undefined || val === null || val === '') return defaultVal
          if (typeof val === 'number') return isNaN(val) ? defaultVal : val
          const cleaned = String(val).replace(/[^0-9.-]/g, '').trim()
          if (cleaned === '' || cleaned === '.' || cleaned === '-') return defaultVal
          const n = Number(cleaned)
          return isNaN(n) ? defaultVal : n
        }

        const cleanType = (val, defaultType = 'percentage') => {
          const s = String(val || '').toLowerCase().trim()
          if (s.includes('diff') || s.includes('subtr')) return 'scheme_differential'
          if (s.includes('scheme')) return 'scheme'
          if (s.includes('flat')) return 'flat'
          if (s.includes('percent')) return 'percentage'
          return defaultType
        }

        const cleanCategory = (val) => {
          const s = String(val || '').trim().toUpperCase()
          if (s === 'MF' || s.includes('MUTUAL')) return 'MF'
          if (s === 'SIF') return 'SIF'
          if (s === 'PMS') return 'PMS'
          if (s === 'AIF') return 'AIF'
          if (s.includes('GIFT')) return 'GIFT_CITY_FUNDS'
          if (s.includes('GOVT') || s.includes('POST')) return 'GOVT_FD'
          if (s === 'FD' || s.includes('FIXED')) return 'FD'
          if (s.includes('BOND')) return 'BOND'
          if (s.includes('NCD')) return 'NCD'
          if (s.includes('LIFE')) return 'INS_LIFE'
          if (s.includes('HEALTH')) return 'INS_HEALTH'
          if (s.includes('GEN')) return 'INS_GENERAL'
          if (s.includes('INS')) return 'INS'
          if (s.includes('MISC')) return 'MISC'
          return s || 'MF'
        }

        const cleanTxnType = (val) => {
          const s = String(val || '').trim().toUpperCase()
          if (s === '*' || s.includes('ALL')) return '*'
          if (s.includes('SWITCH')) return 'SWITCH_OVER'
          if (s.includes('STP')) return 'STP'
          if (s.includes('SIP')) return 'SIP'
          if (s.includes('LUMP')) return 'LUMPSUM'
          if (s.includes('SWP')) return 'SWP'
          if (s.includes('FRESH')) return 'FRESH'
          if (s.includes('RENEW')) return 'RENEWAL'
          if (s.includes('SINGLE')) return 'SINGLE_PREMIUM'
          if (s.includes('SECOND')) return 'SECONDARY'
          if (s.includes('ONE')) return 'ONE_TIME'
          return s || '*'
        }

        if (file.name.endsWith('.json')) {
          const json = JSON.parse(text)
          const rulesArr = Array.isArray(json) ? json : json.rules
          if (!Array.isArray(rulesArr)) throw new Error('Invalid JSON format: expected array of rules')
          const normalized = rulesArr.map(item => ({
            category: cleanCategory(item.category || item.productCategory),
            txn_type: cleanTxnType(item.txn_type || item.transactionType || item.type),
            cc_type: cleanType(item.cc_type || item.ccType),
            cc_value: cleanNumber(item.cc_value ?? item.ccValue ?? item.cc),
            si_type: cleanType(item.si_type || item.siType),
            si_value: cleanNumber(item.si_value ?? item.siValue ?? item.si),
            stp_base: ['corpus', 'installment', 'tenure_total'].includes(String(item.stp_base || item.stpBase).toLowerCase()) ? String(item.stp_base || item.stpBase).toLowerCase() : 'corpus',
            min_amount: cleanNumber(item.min_amount ?? item.minAmount ?? item.min),
            max_amount: item.max_amount !== undefined && item.max_amount !== null && item.max_amount !== '' ? cleanNumber(item.max_amount ?? item.maxAmount, null) : null,
            is_active: item.is_active !== false && item.isActive !== false && item.status !== 'Inactive',
            description: String(item.description || item.desc || '').trim()
          }))
          setParsedImportRules(normalized)
          return
        }

        // Parse CSV
        const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0)
        if (lines.length < 2) {
          setImportErrors(['CSV file must have a header row and at least one data row'])
          return
        }

        const parseLine = (line) => {
          const values = []
          let current = ''
          let inQuotes = false
          for (let i = 0; i < line.length; i++) {
            const char = line[i]
            if (char === '"') {
              if (inQuotes && line[i + 1] === '"') {
                current += '"'
                i++
              } else {
                inQuotes = !inQuotes
              }
            } else if (char === ',' && !inQuotes) {
              values.push(current.trim())
              current = ''
            } else {
              current += char
            }
          }
          values.push(current.trim())
          return values
        }

        const rawHeaders = parseLine(lines[0]).map(h => h.toLowerCase().replace(/[^a-z0-9_]/g, ''))

        const findHeaderIdx = (exactMatches, partialMatches = [], excludeSubstrings = []) => {
          for (const match of exactMatches) {
            const idx = rawHeaders.findIndex(h => h === match)
            if (idx !== -1) return idx
          }
          for (const match of partialMatches) {
            const idx = rawHeaders.findIndex(h => h.includes(match) && !excludeSubstrings.some(ex => h.includes(ex)))
            if (idx !== -1) return idx
          }
          return -1
        }

        const catIdx = findHeaderIdx(['category', 'cat', 'productcategory'], ['category', 'cat'])
        const txnIdx = findHeaderIdx(['transactiontype', 'transaction_type', 'txntype', 'txn_type', 'type', 'transaction'], ['transaction', 'txn'])
        const ccTypeIdx = findHeaderIdx(['cctype', 'cc_type', 'calculationmodecc', 'cccalculationmode', 'ccmode'], ['cctype', 'cc_type', 'ccmode'])
        const ccValIdx = findHeaderIdx(['ccvalue', 'cc_value', 'ccval', 'cc', 'cc_percent', 'ccpercentage', 'collectioncredit'], ['ccvalue', 'cc_val', 'ccval', 'collectioncredit', 'cc'], ['type', 'mode'])
        const siTypeIdx = findHeaderIdx(['sitype', 'si_type', 'calculationmodesi', 'sicalculationmode', 'simode'], ['sitype', 'si_type', 'simode'])
        const siValIdx = findHeaderIdx(['sivalue', 'si_value', 'sival', 'si', 'si_percent', 'sipercentage', 'salesincentive'], ['sivalue', 'si_val', 'sival', 'salesincentive', 'si'], ['type', 'mode'])
        const stpBaseIdx = findHeaderIdx(['stpbase', 'stp_base', 'stpbasis'], ['stpbase', 'stp_base'])
        const minAmtIdx = findHeaderIdx(['minamount', 'min_amount', 'minamt', 'min', 'minimumamount'], ['minamount', 'min_amount', 'minamt'], ['max'])
        const maxAmtIdx = findHeaderIdx(['maxamount', 'max_amount', 'maxamt', 'max', 'maximumamount'], ['maxamount', 'max_amount', 'maxamt'], ['min'])
        const statusIdx = findHeaderIdx(['status', 'active', 'is_active', 'isactive'], ['status', 'is_active'])
        const descIdx = findHeaderIdx(['description', 'desc', 'notes', 'remarks'], ['description', 'desc', 'notes'])

        const parsed = []
        const errs = []

        for (let i = 1; i < lines.length; i++) {
          const cols = parseLine(lines[i])
          if (cols.length === 0 || (cols.length === 1 && cols[0] === '')) continue

          const categoryRaw = catIdx >= 0 ? cols[catIdx] : (cols[0] || 'MF')
          const txnRaw = txnIdx >= 0 ? cols[txnIdx] : (cols[1] || '*')
          const ccTypeRaw = ccTypeIdx >= 0 ? cols[ccTypeIdx] : 'percentage'
          const ccValRaw = ccValIdx >= 0 ? cols[ccValIdx] : 0
          const siTypeRaw = siTypeIdx >= 0 ? cols[siTypeIdx] : 'percentage'
          const siValRaw = siValIdx >= 0 ? cols[siValIdx] : 0
          const stpBaseRaw = stpBaseIdx >= 0 ? cols[stpBaseIdx] : 'corpus'
          const minAmtRaw = minAmtIdx >= 0 ? cols[minAmtIdx] : 0
          const maxAmtRaw = maxAmtIdx >= 0 ? cols[maxAmtIdx] : ''
          const statusRaw = statusIdx >= 0 ? cols[statusIdx].toLowerCase() : 'active'
          const is_active = statusRaw !== 'inactive' && statusRaw !== 'false' && statusRaw !== '0'
          const description = descIdx >= 0 ? cols[descIdx] : ''

          const category = cleanCategory(categoryRaw)
          const txn_type = cleanTxnType(txnRaw)
          const cc_type = cleanType(ccTypeRaw)
          const cc_value = cleanNumber(ccValRaw, 0)
          const si_type = cleanType(siTypeRaw)
          const si_value = cleanNumber(siValRaw, 0)
          const stp_base = ['corpus', 'installment', 'tenure_total'].includes(String(stpBaseRaw || '').toLowerCase()) ? String(stpBaseRaw).toLowerCase() : 'corpus'
          const min_amount = cleanNumber(minAmtRaw, 0)
          const max_amount = maxAmtRaw !== '' && maxAmtRaw !== undefined && maxAmtRaw !== null ? cleanNumber(maxAmtRaw, null) : null

          if (!category) {
            errs.push(`Row ${i + 1}: Category is missing`)
            continue
          }

          parsed.push({
            category,
            txn_type,
            cc_type,
            cc_value,
            si_type,
            si_value,
            stp_base,
            min_amount,
            max_amount,
            is_active,
            description: String(description || '').trim()
          })
        }

        setParsedImportRules(parsed)
        setImportErrors(errs)
      } catch (err) {
        setImportErrors(['Failed to parse file: ' + err.message])
      }
    }
    reader.readAsText(file)
  }

  // Execute Bulk Import
  const handleExecuteImport = async () => {
    if (!parsedImportRules || parsedImportRules.length === 0) {
      alert('No valid rules found to import.')
      return
    }
    setImporting(true)
    setImportResult(null)
    try {
      const res = await api.bulkImportCCSIRules(token, {
        rules: parsedImportRules,
        replace_all: replaceAll
      })
      setImportResult(res)
      loadRules()
    } catch (err) {
      alert('Import failed: ' + (err.message || String(err)))
    } finally {
      setImporting(false)
    }
  }

  const filteredRules = rules
    .filter(r => {
      if (selectedCategory && selectedCategory !== 'ALL') {
        const rCat = (r.category || '').toUpperCase()
        if (selectedCategory === 'MF') {
          if (!['MF', 'SIF', 'PMS', 'AIF', 'GIFT_CITY_FUNDS'].includes(rCat)) return false
        } else if (selectedCategory === 'INS') {
          if (!['INS', 'INS_LIFE', 'INS_HEALTH', 'INS_GENERAL'].includes(rCat)) return false
        } else {
          if (rCat !== selectedCategory) return false
        }
      }
      if (!searchQuery) return true
      const q = searchQuery.toLowerCase()
      return (
        (r.category || '').toLowerCase().includes(q) ||
        (r.txn_type || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
      )
    })
    .sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0
      if (dateA !== dateB) return dateA - dateB
      return (Number(a.min_amount) || 0) - (Number(b.min_amount) || 0)
    })

  return (
    <div>
      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <FiPlus className="w-4 h-4 mr-2" />
            Add Rule
          </button>
          <button
            onClick={handleExportRules}
            disabled={exporting}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiDownload className={`w-4 h-4 mr-2 ${exporting ? 'animate-spin' : ''}`} />
            {exporting ? 'Exporting...' : 'Export All'}
          </button>
          <button
            onClick={() => {
              setShowImportModal(true)
              setImportFile(null)
              setParsedImportRules([])
              setImportErrors([])
              setImportResult(null)
            }}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiUpload className="w-4 h-4 mr-2" />
            Import
          </button>
        </div>

        <button
          onClick={loadRules}
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          <FiRefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search rules by category, type, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-[var(--stroke)] rounded-lg bg-[var(--card-bg-opaque)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>
      </div>

      {/* Category filter pills */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-[var(--text-secondary)]">Rule category</span>
        {MAIN_CATEGORIES.map(cat => (
          <button
            key={cat.value}
            type="button"
            onClick={() => setSelectedCategory(cat.value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${selectedCategory === cat.value
                ? 'bg-[var(--accent)] text-black dark:text-white'
                : 'bg-[var(--card-hover)] text-[var(--text-secondary)] hover:bg-[var(--stroke)]'
              }`}
          >
            {cat.shortLabel || cat.label}
          </button>
        ))}
      </div>

      {/* Rules Table */}
      <div className="rounded-lg shadow overflow-hidden border border-[var(--stroke)] bg-[var(--card-bg)]">
        {loading ? (
          <div className="p-12 text-center text-[var(--text-muted)] flex items-center justify-center gap-2 text-sm font-medium">
            <FiRefreshCw className="w-6 h-6 animate-spin text-[var(--text-muted)] mx-auto" />
          </div>
        ) : error ? (
          <div className="p-6 text-center text-sm font-medium text-[var(--error)] bg-[var(--error-muted)]">{error}</div>
        ) : filteredRules.length === 0 ? (
          <div className="p-12 text-center text-[var(--text-muted)] space-y-3">
            <FiInfo className="w-8 h-8 mx-auto text-[var(--text-muted)]" />
            <p className="font-medium text-sm">No rules configured for this filter.</p>
            <button
              onClick={handleOpenCreateModal}
              className="text-xs text-[var(--accent)] font-semibold hover:underline"
            >
              + Create the first rule
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[var(--stroke)]/70">
              <thead className="bg-[var(--card-hover)]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Transaction Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    CC
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    SI
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Amount Range
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-[var(--card-bg)] divide-y divide-[var(--stroke)]/70">
                {filteredRules.map((rule, idx) => {
                  const badge = getCategoryDisplayBadge(rule.category)
                  const isStp = rule.txn_type === 'STP'
                  const isSwitch = rule.txn_type === 'SWITCH_OVER'
                  return (
                    <tr
                      key={rule._key || idx}
                      className="hover:bg-[var(--card-bg-opaque)]"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--accent-muted)] text-[var(--accent)]">
                          {badge.label}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-[var(--text-primary)]">
                          {rule.txn_type === '*' || !rule.txn_type ? 'All Types (*)' : isSwitch ? 'Switch Over' : isStp ? 'STP' : rule.txn_type}
                        </div>
                        {isStp && (
                          <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                            Basis: {rule.stp_base === 'installment' ? 'Installment Amount' : rule.stp_base === 'tenure_total' ? 'Total Tenure' : 'Original Scheme Amount'}
                          </div>
                        )}
                        {rule.description && (
                          <div className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-1">{rule.description}</div>
                        )}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-blue-600 dark:text-blue-400">
                        {rule.cc_type === 'flat'
                          ? `₹${rule.cc_value}`
                          : rule.cc_type === 'scheme_differential' || rule.cc_type === 'differential_subtraction'
                            ? 'Target CC − Source CC (Floor 0%)'
                            : rule.cc_type === 'scheme'
                              ? 'Target Scheme CC%'
                              : `${rule.cc_value}%`}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        {rule.si_type === 'flat'
                          ? `₹${rule.si_value}`
                          : rule.si_type === 'scheme_differential' || rule.si_type === 'differential_subtraction'
                            ? 'Target SI − Source SI (Floor 0%)'
                            : rule.si_type === 'scheme'
                              ? 'Target Scheme SI%'
                              : `${rule.si_value}%`}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[var(--text-secondary)]">
                        {rule.min_amount || rule.max_amount ? (
                          <span>
                            ₹{Number(rule.min_amount || 0).toLocaleString()} - {rule.max_amount ? `₹${Number(rule.max_amount).toLocaleString()}` : '∞'}
                          </span>
                        ) : (
                          <span>Any Amount</span>
                        )}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${rule.is_active !== false
                            ? 'bg-[var(--success-muted)] text-[var(--success)]'
                            : 'bg-[var(--error-muted)] text-[var(--error)]'
                          }`}>
                          {rule.is_active !== false ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleOpenEditModal(rule)}
                          className="text-[var(--accent)] hover:text-[var(--accent)]/90 mr-4"
                          title="Edit Rule"
                        >
                          <FiEdit className="w-5 h-5 inline-block" />
                        </button>
                        <button
                          onClick={() => handleDeleteRule(rule._key)}
                          className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                          title="Delete Rule"
                        >
                          <FiTrash2 className="w-5 h-5 inline-block" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Rule Modal */}
      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        size="lg"
        variant="dashboard"
      >
        <div className="flex items-center justify-between border-b border-[var(--stroke)] px-6 py-4">
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
              {editingRule ? 'Edit CC & SI Rule' : 'Add New CC & SI Rule'}
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Set Collection Credit (CC) and Sales Incentive (SI) calculation parameters.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-hover)] rounded-xl transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSaveRule} className="flex flex-col flex-1 min-h-0">
          <div className="p-6 space-y-4 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Product Category
                </label>
                <select
                  value={formMainCategory}
                  onChange={(e) => {
                    const newMain = e.target.value
                    setFormMainCategory(newMain)
                    if (newMain === 'MF') {
                      setFormData({ ...formData, category: 'MF', txn_type: 'SIP' })
                    } else if (newMain === 'INS') {
                      setFormData({ ...formData, category: 'INS_LIFE', txn_type: 'FRESH' })
                    } else {
                      const appTxns = getApplicableTxnTypes(newMain)
                      const defaultTxn = appTxns[1]?.value || '*'
                      setFormData({ ...formData, category: newMain, txn_type: defaultTxn })
                    }
                  }}
                  className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                >
                  {MAIN_CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              {formMainCategory === 'MF' && (
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    MF Sub-Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      const newSubCat = e.target.value
                      const appTxns = getApplicableTxnTypes(newSubCat)
                      const curTxnValid = appTxns.some(t => t.value === formData.txn_type)
                      setFormData({
                        ...formData,
                        category: newSubCat,
                        txn_type: curTxnValid ? formData.txn_type : (appTxns[1]?.value || 'SIP')
                      })
                    }}
                    className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] font-medium rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                  >
                    {MF_SUB_CATEGORIES.map(sub => (
                      <option key={sub.value} value={sub.value}>{sub.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {formMainCategory === 'INS' && (
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                    Insurance Type
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      const newSubCat = e.target.value
                      const appTxns = getApplicableTxnTypes(newSubCat)
                      const curTxnValid = appTxns.some(t => t.value === formData.txn_type)
                      setFormData({
                        ...formData,
                        category: newSubCat,
                        txn_type: curTxnValid ? formData.txn_type : (appTxns[1]?.value || 'FRESH')
                      })
                    }}
                    className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] font-medium rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                  >
                    {INS_SUB_CATEGORIES.map(sub => (
                      <option key={sub.value} value={sub.value}>{sub.label}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className={formMainCategory === 'MF' || formMainCategory === 'INS' ? 'sm:col-span-2' : ''}>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Transaction Type
                </label>
                <select
                  value={formData.txn_type}
                  onChange={(e) => setFormData({ ...formData, txn_type: e.target.value })}
                  className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                >
                  {getApplicableTxnTypes(formData.category).map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* STP Calculation Basis Config */}
            {formData.txn_type === 'STP' && (
              <div className="p-4 bg-[var(--canvas)] dark:bg-[var(--card-bg-opaque)] rounded-xl border border-[var(--stroke)] space-y-2">
                <label className="block text-xs font-semibold text-[var(--text-primary)]">
                  STP Calculation Base Amount
                </label>
                <select
                  value={formData.stp_base || 'corpus'}
                  onChange={(e) => setFormData({ ...formData, stp_base: e.target.value })}
                  className="w-full h-9 px-3 bg-[var(--card-bg-opaque)] border border-[var(--stroke)] rounded-lg text-xs text-[var(--text-primary)] font-medium outline-none focus:ring-2 focus:ring-[var(--ring)]"
                >
                  <option value="corpus">Original Scheme Amount (Default)</option>
                  <option value="installment">Recurring Transfer Installment Amount</option>
                </select>

              </div>
            )}
            {/* CC Rule Input */}
            <div className="p-4 bg-[var(--canvas)] dark:bg-[var(--card-bg-opaque)] rounded-xl border border-[var(--stroke)] space-y-3">
              <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                Collection Credit (CC)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Calculation Mode</span>
                  <select
                    value={formData.cc_type}
                    onChange={(e) => {
                      const newType = e.target.value
                      const isScheme = newType === 'scheme' || newType === 'scheme_differential'
                      setFormData({
                        ...formData,
                        cc_type: newType,
                        cc_value: isScheme && (formData.cc_value === '0' || formData.cc_value === 0) ? '' : formData.cc_value
                      })
                    }}
                    className="w-full h-9 px-2.5 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-lg outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  >
                    <option value="percentage">Fixed Percentage (%)</option>
                    <option value="scheme">Target Scheme</option>
                    <option value="scheme_differential">Target Scheme − Source Scheme (Floor 0%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    {formData.cc_type === 'scheme_differential'
                      ? 'Fallback CC% (Optional, 0% Default)'
                      : formData.cc_type === 'scheme'
                        ? 'Fallback / Target CC%'
                        : 'Value'}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required={formData.cc_type !== 'scheme' && formData.cc_type !== 'scheme_differential'}
                    placeholder={
                      formData.cc_type === 'scheme_differential'
                        ? 'Auto: Target CC - Source CC (Floor 0)'
                        : formData.cc_type === 'scheme'
                          ? 'Auto from Target Scheme'
                          : 'e.g. 100'
                    }
                    value={formData.cc_value}
                    onKeyDown={(e) => { if (e.key === '-') e.preventDefault() }}
                    onChange={(e) => {
                      const v = e.target.value
                      if (v !== '' && Number(v) < 0) return
                      setFormData({ ...formData, cc_value: v })
                    }}
                    onWheel={(e) => e.currentTarget.blur()}
                    className="w-full h-9 px-2.5 text-sm font-semibold bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-lg outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                </div>
              </div>
            </div>

            {/* SI Rule Input */}
            <div className="p-4 bg-[var(--canvas)] dark:bg-[var(--card-bg-opaque)] rounded-xl border border-[var(--stroke)] space-y-3">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block">
                Sales Incentive (SI)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Calculation Mode</span>
                  <select
                    value={formData.si_type}
                    onChange={(e) => {
                      const newType = e.target.value
                      const isScheme = newType === 'scheme' || newType === 'scheme_differential'
                      setFormData({
                        ...formData,
                        si_type: newType,
                        si_value: isScheme && (formData.si_value === '0' || formData.si_value === 0) ? '' : formData.si_value
                      })
                    }}
                    className="w-full h-9 px-2.5 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-lg outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  >
                    <option value="percentage">Fixed Percentage (%)</option>
                    <option value="scheme">Target Scheme SI</option>
                    <option value="scheme_differential">Target Scheme − Source Scheme (Floor 0%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                    {formData.si_type === 'scheme_differential'
                      ? 'Fallback SI% (Optional, 0% Default)'
                      : formData.si_type === 'scheme'
                        ? 'Fallback / Target SI%'
                        : 'Value'}
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required={formData.si_type !== 'scheme' && formData.si_type !== 'scheme_differential'}
                    placeholder={
                      formData.si_type === 'scheme_differential'
                        ? 'Auto: Target SI - Source SI (Floor 0)'
                        : formData.si_type === 'scheme'
                          ? 'Auto from Target Scheme'
                          : 'e.g. 0.5'
                    }
                    value={formData.si_value}
                    onKeyDown={(e) => { if (e.key === '-') e.preventDefault() }}
                    onChange={(e) => {
                      const v = e.target.value
                      if (v !== '' && Number(v) < 0) return
                      setFormData({ ...formData, si_value: v })
                    }}
                    onWheel={(e) => e.currentTarget.blur()}
                    className="w-full h-9 px-2.5 text-sm font-semibold bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-lg outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                </div>
              </div>
            </div>

            {/* Amount Thresholds */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Min Amount (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.min_amount}
                  onKeyDown={(e) => { if (e.key === '-') e.preventDefault() }}
                  onChange={(e) => {
                    const v = e.target.value
                    if (v !== '' && Number(v) < 0) return
                    setFormData({ ...formData, min_amount: v })
                  }}
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] rounded-xl text-[var(--text-primary)] font-medium outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Max Amount (₹, optional)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="No upper limit"
                  value={formData.max_amount}
                  onKeyDown={(e) => { if (e.key === '-') e.preventDefault() }}
                  onChange={(e) => {
                    const v = e.target.value
                    if (v !== '' && Number(v) < 0) return
                    setFormData({ ...formData, max_amount: v })
                  }}
                  onWheel={(e) => e.currentTarget.blur()}
                  className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] rounded-xl text-[var(--text-primary)] font-medium outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Description / Notes
              </label>
              <input
                type="text"
                placeholder="e.g. MF Switch Over standard CC rule"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] rounded-xl text-[var(--text-primary)] font-normal outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="rule_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="rounded text-[var(--accent)] focus:ring-[var(--ring)] w-4 h-4 cursor-pointer"
              />
              <label htmlFor="rule_active" className="text-xs font-medium text-[var(--text-secondary)] cursor-pointer select-none">
                Enable Rule
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[var(--stroke)]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--card-hover)] rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[var(--accent)] hover:bg-[var(--accent-hover)] rounded-xl shadow-sm disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : editingRule ? 'Update Rule' : 'Save Rule'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Tester Modal */}
      <Modal
        open={isTesterOpen}
        onClose={() => setIsTesterOpen(false)}
        size="lg"
        variant="dashboard"
      >
        <div className="flex items-center justify-between border-b border-[var(--stroke)] px-6 py-4">
          <div className="flex items-center gap-2">
            <FiSliders className="w-5 h-5 text-[var(--accent)]" />
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">Rule Evaluator Simulator</h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Simulate and test CC & SI values based on live active rules.
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsTesterOpen(false)}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-hover)] rounded-xl transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Product Category</label>
              <select
                value={testMainCategory}
                onChange={(e) => {
                  const newMain = e.target.value
                  setTestMainCategory(newMain)
                  if (newMain === 'MF') {
                    setTestPayload({ ...testPayload, category: 'MF', txn_type: 'SIP' })
                  } else if (newMain === 'INS') {
                    setTestPayload({ ...testPayload, category: 'INS_LIFE', txn_type: 'FRESH' })
                  } else {
                    const appTxns = getApplicableTxnTypes(newMain)
                    setTestPayload({ ...testPayload, category: newMain, txn_type: appTxns[1]?.value || '*' })
                  }
                }}
                className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
              >
                {MAIN_CATEGORIES.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            {testMainCategory === 'MF' && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">MF Sub-Category</label>
                <select
                  value={testPayload.category}
                  onChange={(e) => {
                    const newSub = e.target.value
                    const appTxns = getApplicableTxnTypes(newSub)
                    const curValid = appTxns.some(t => t.value === testPayload.txn_type)
                    setTestPayload({
                      ...testPayload,
                      category: newSub,
                      txn_type: curValid ? testPayload.txn_type : (appTxns[1]?.value || 'SIP')
                    })
                  }}
                  className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] font-medium rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                >
                  {MF_SUB_CATEGORIES.map(sub => (
                    <option key={sub.value} value={sub.value}>{sub.label}</option>
                  ))}
                </select>
              </div>
            )}

            {testMainCategory === 'INS' && (
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Insurance Type</label>
                <select
                  value={testPayload.category}
                  onChange={(e) => {
                    const newSub = e.target.value
                    const appTxns = getApplicableTxnTypes(newSub)
                    const curValid = appTxns.some(t => t.value === testPayload.txn_type)
                    setTestPayload({
                      ...testPayload,
                      category: newSub,
                      txn_type: curValid ? testPayload.txn_type : (appTxns[1]?.value || 'FRESH')
                    })
                  }}
                  className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] font-medium rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                >
                  {INS_SUB_CATEGORIES.map(sub => (
                    <option key={sub.value} value={sub.value}>{sub.label}</option>
                  ))}
                </select>
              </div>
            )}

            <div className={testMainCategory === 'MF' || testMainCategory === 'INS' ? 'sm:col-span-2' : ''}>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Transaction Type</label>
              <select
                value={testPayload.txn_type}
                onChange={(e) => setTestPayload({ ...testPayload, txn_type: e.target.value })}
                className="w-full h-10 px-3 text-sm bg-[var(--card-bg-opaque)] border border-[var(--stroke)] text-[var(--text-primary)] rounded-xl outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
              >
                {getApplicableTxnTypes(testPayload.category).filter(t => t.value !== '*').map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* STP specific inputs for simulation */}
          {testPayload.txn_type === 'STP' ? (
            <div className="space-y-3 p-4 bg-[var(--card-bg-opaque)] rounded-xl border border-[var(--stroke)]">
              <div className="text-xs font-semibold text-[var(--text-primary)]">STP Simulation Parameters</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Source Scheme Code (From)</label>
                  <input
                    type="text"
                    value={testPayload.source_scheme_code}
                    onChange={(e) => setTestPayload({ ...testPayload, source_scheme_code: e.target.value, scheme_code: e.target.value })}
                    className="w-full h-9 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-lg text-xs font-medium text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="e.g. 100034"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Target Scheme Code (To)</label>
                  <input
                    type="text"
                    value={testPayload.target_scheme_code}
                    onChange={(e) => setTestPayload({ ...testPayload, target_scheme_code: e.target.value, stp_target_scheme_code: e.target.value })}
                    className="w-full h-9 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-lg text-xs font-medium text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="e.g. 100056"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Original Investment Corpus (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={testPayload.stp_original_amount}
                    onChange={(e) => setTestPayload({ ...testPayload, stp_original_amount: e.target.value, amount: e.target.value })}
                    className="w-full h-9 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-lg text-sm font-semibold text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="e.g. 500000"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Installment Transfer (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={testPayload.stp_amount}
                    onChange={(e) => setTestPayload({ ...testPayload, stp_amount: e.target.value })}
                    className="w-full h-9 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-lg text-sm font-semibold text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="e.g. 10000"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Period (Installments Count)</label>
                <input
                  type="number"
                  min="1"
                  value={testPayload.period_installments}
                  onChange={(e) => setTestPayload({ ...testPayload, period_installments: e.target.value })}
                  className="w-full h-9 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-lg text-sm font-semibold text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  placeholder="e.g. 12"
                />
              </div>
            </div>
          ) : testPayload.txn_type === 'SWITCH_OVER' ? (
            <div className="space-y-3 p-4 bg-[var(--card-bg-opaque)] rounded-xl border border-[var(--stroke)]">
              <div className="text-xs font-semibold text-[var(--text-primary)]">Switch Over Simulation Parameters</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Source Scheme Code (From)</label>
                  <input
                    type="text"
                    value={testPayload.source_scheme_code}
                    onChange={(e) => setTestPayload({ ...testPayload, source_scheme_code: e.target.value, switch_from_scheme_code: e.target.value })}
                    className="w-full h-9 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-lg text-xs font-medium text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="e.g. 100034"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Target Scheme Code (To)</label>
                  <input
                    type="text"
                    value={testPayload.target_scheme_code}
                    onChange={(e) => setTestPayload({ ...testPayload, target_scheme_code: e.target.value, switch_to_scheme_code: e.target.value })}
                    className="w-full h-9 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-lg text-xs font-medium text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
                    placeholder="e.g. 100056"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Switch Value / Corpus (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={testPayload.switch_value}
                  onChange={(e) => setTestPayload({ ...testPayload, switch_value: e.target.value, amount: e.target.value })}
                  className="w-full h-10 px-3 bg-[var(--card-bg)] border border-[var(--stroke)] rounded-xl text-sm font-semibold text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
                  placeholder="e.g. 100000"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">Investment Amount (₹)</label>
              <input
                type="number"
                min="0"
                value={testPayload.amount}
                onKeyDown={(e) => { if (e.key === '-') e.preventDefault() }}
                onChange={(e) => {
                  const v = e.target.value
                  if (v !== '' && Number(v) < 0) return
                  setTestPayload({ ...testPayload, amount: v })
                }}
                onWheel={(e) => e.currentTarget.blur()}
                className="w-full h-10 px-3 bg-[var(--card-bg-opaque)] border border-[var(--stroke)] rounded-xl text-sm font-semibold text-[var(--text-primary)] outline-none focus:ring-2 focus:ring-[var(--ring)] focus:border-[var(--accent)] transition-colors"
              />
            </div>
          )}

          <button
            onClick={handleRunTest}
            disabled={evaluating}
            className="w-full h-10 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white font-semibold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
          >
            {evaluating ? 'Evaluating...' : 'Evaluate Rule Calculation'}
          </button>

          {testResult && (
            <div className="p-4 bg-[var(--card-bg-opaque)] rounded-xl border border-[var(--stroke)] space-y-3 mt-4">
              <div className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Calculation Outcome</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-[var(--card-bg)] rounded-xl border border-[var(--stroke)]">
                  <div className="text-xs text-blue-600 dark:text-blue-400 font-medium">Calculated CC</div>
                  <div className="text-lg sm:text-xl font-bold text-blue-600 dark:text-blue-400 mt-0.5">₹{testResult.cc_amount}</div>
                </div>
                <div className="p-3 bg-[var(--card-bg)] rounded-xl border border-[var(--stroke)]">
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Calculated SI</div>
                  <div className="text-lg sm:text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">₹{testResult.si_amount}</div>
                </div>
              </div>
              <div className="text-xs text-[var(--text-secondary)] pt-1 space-y-1 font-medium">
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">Evaluated Amount:</span> ₹{Number(testResult.amount_used || 0).toLocaleString()}
                </div>
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">Applied Rule:</span> {testResult.rule_id ? testResult.rule_label : 'No custom rule matched (Standard scheme calculation applies)'}
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>



      {/* Import CC & SI Rules Modal */}
      <Modal
        open={showImportModal}
        onClose={() => {
          if (!importing) setShowImportModal(false)
        }}
        size="lg"
        variant="dashboard"
      >
        <div className="flex items-center justify-between border-b border-[var(--stroke)] px-6 py-4">
          <div className="flex items-center gap-2">
            <FiUpload className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <div>
              <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">Import CC & SI Rules</h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Upload a CSV or JSON file to batch create or update rules.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowImportModal(false)}
            disabled={importing}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--card-hover)] rounded-xl transition-colors disabled:opacity-50"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto max-h-[75vh]">
          {/* Step 1: Download Template */}
          <div className="p-4 rounded-xl border border-[var(--stroke)] bg-[var(--card-hover)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Need the format template?</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">
                Download the sample CSV file with valid columns and example rules.
              </div>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[var(--card-bg-opaque)] text-[var(--text-primary)] border border-[var(--stroke)] hover:bg-[var(--card-hover)] transition-colors whitespace-nowrap"
            >
              <FiDownload className="w-4 h-4 mr-1.5 text-[var(--accent)]" />
              Download Template (.csv)
            </button>
          </div>

          {/* Step 2: File Selector */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Select CSV or JSON File
            </label>
            <input
              type="file"
              accept=".csv, .json, text/csv, application/json"
              onChange={handleFileSelect}
              className="w-full text-xs sm:text-sm text-[var(--text-secondary)] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[var(--accent)] file:text-white hover:file:bg-[var(--accent-hover)] cursor-pointer"
            />
          </div>

          {/* Import Strategy */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="replace_all_rules"
              checked={replaceAll}
              onChange={(e) => setReplaceAll(e.target.checked)}
              className="rounded text-red-600 focus:ring-red-500 w-4 h-4 cursor-pointer"
            />
            <label htmlFor="replace_all_rules" className="text-xs font-medium text-[var(--text-secondary)] cursor-pointer select-none">
              <span className="text-red-600 font-semibold">Replace all existing rules</span> (Overwrites active collection)
            </label>
          </div>

          {/* Parsed Status */}
          {parsedImportRules.length > 0 && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              ✓ {parsedImportRules.length} rule(s) parsed and ready to import
            </div>
          )}

          {/* Error List */}
          {importErrors.length > 0 && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl space-y-1 text-xs text-red-600 dark:text-red-400">
              <div className="font-semibold flex items-center gap-1.5">
                <FiAlertCircle className="w-4 h-4" /> Errors Detected:
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {importErrors.map((err, idx) => (
                  <li key={idx}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Import Result Notification */}
          {importResult && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-700 dark:text-emerald-300 font-medium">
              {importResult.message}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[var(--stroke)]">
          <button
            type="button"
            onClick={() => setShowImportModal(false)}
            disabled={importing}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExecuteImport}
            disabled={importing || parsedImportRules.length === 0}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm transition-colors disabled:opacity-50"
          >
            {importing ? 'Importing...' : `Import ${parsedImportRules.length > 0 ? `(${parsedImportRules.length} Rules)` : ''}`}
          </button>
        </div>
      </Modal>
    </div>
  )
}

export default CCSIRulesView
