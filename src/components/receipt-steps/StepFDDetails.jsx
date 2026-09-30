import React, { useState, useEffect, useRef, useMemo } from 'react'
import { api } from '../../api'
import DatePickerInput from '../ui/DatePickerInput.jsx'
import { findMatchingFdSlab, getEffectiveBonusesBps } from '../../utils/fdSlabMatch.js'
import { blockWheelOnNumberInput } from '../../utils/blockWheelOnNumberInput.js'

export default function StepFDDetails({ onBack, onNext, token, issuer, scheme, isGovtScheme = false, initialData }) {
  const todayYyyyMmDd = new Date().toISOString().split('T')[0]
  const [principalAmount, setPrincipalAmount] = useState(initialData?.principalAmount || '')
  const [tenureUnit, setTenureUnit] = useState(initialData?.tenureUnit || 'months') // 'months' | 'days'
  const [tenureValue, setTenureValue] = useState(initialData?.tenureValue || initialData?.tenureMonths || '')
  const [payoutFrequency, setPayoutFrequency] = useState(initialData?.payoutFrequency || '')
  const [bookingDate, setBookingDate] = useState(initialData?.bookingDate || todayYyyyMmDd)
  const [seniorCitizen, setSeniorCitizen] = useState(initialData?.seniorCitizen || false)
  const [women, setWomen] = useState(initialData?.women || false)
  const [renewal, setRenewal] = useState(initialData?.renewal || false)
  const [form15g15h, setForm15g15h] = useState(initialData?.form121 ?? initialData?.form15g15h ?? false)
  const [applicationNumber, setApplicationNumber] = useState(initialData?.applicationNumber || '')
  const [fdTransactionType, setFdTransactionType] = useState(initialData?.fdTransactionType || 'Fresh')
  const [renewalInvestmentType, setRenewalInvestmentType] = useState(initialData?.renewalInvestmentType || 'same')
  const [renewalAdditionalAmount, setRenewalAdditionalAmount] = useState(initialData?.renewalAdditionalAmount || '')
  
  // Auto-computed fields
  const [lockedInterestRatePa, setLockedInterestRatePa] = useState(null)
  const [effectiveYieldPa, setEffectiveYieldPa] = useState(null)
  const [maturityDate, setMaturityDate] = useState(null)
  const [maturityAmount, setMaturityAmount] = useState(null)
  
  const [rateCalculation, setRateCalculation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [rateError, setRateError] = useState(null)
  const [tenureQuickSelectOptions, setTenureQuickSelectOptions] = useState([]) // { value, label } for buttons (specific + ranges)
  const [availableRateSlabs, setAvailableRateSlabs] = useState([]) // All matching rate slabs (specific + ranges)
  const [fullScheme, setFullScheme] = useState(scheme) // Store full scheme with rate_slabs
  /** Which tenure units exist in rate slabs for the selected payout frequency (for UI: show days/months/both). */
  const [tenureUnitAvailability, setTenureUnitAvailability] = useState({ hasDays: true, hasMonths: true })
  const skipAutoTenureFromSlabsRef = useRef(
    initialData?.tenureUnit != null && String(initialData.tenureUnit).trim() !== ''
  )

  // Fetch full scheme with rate_slabs if not already included
  useEffect(() => {
    const fetchFullScheme = async () => {
      if (!scheme?.scheme_id || !token || !issuer) return
      
      // If scheme already has rate_slabs, use it
      if (scheme.rate_slabs && Array.isArray(scheme.rate_slabs) && scheme.rate_slabs.length > 0) {
        setFullScheme(scheme)
        return
      }
      
      // Otherwise, fetch full scheme details
      try {
        const issuer_key = issuer?._key || issuer?.issuer_key
        const fetchedScheme = await api.getFDScheme(token, issuer_key, scheme.scheme_id)
        setFullScheme(fetchedScheme)
      } catch (error) {
        console.error('Failed to fetch full scheme:', error)
        setFullScheme(scheme) // Fallback to original scheme
      }
    }
    
    fetchFullScheme()
  }, [scheme?.scheme_id, token, issuer])

  // Auto-set payout frequency to "On Maturity" for cumulative schemes
  useEffect(() => {
    if (fullScheme?.is_cumulative && !payoutFrequency) {
      setPayoutFrequency('On Maturity')
    } else if (fullScheme?.is_cumulative && payoutFrequency !== 'On Maturity') {
      setPayoutFrequency('On Maturity')
    }
  }, [fullScheme?.is_cumulative])

  // Auto-select first payout frequency for non-cumulative schemes
  useEffect(() => {
    if (!fullScheme || fullScheme.is_cumulative) return
    const freqs = fullScheme.payout_frequency_type
    if (!payoutFrequency && Array.isArray(freqs) && freqs.length > 0) {
      setPayoutFrequency(freqs[0])
    }
  }, [fullScheme?.is_cumulative, fullScheme?.payout_frequency_type, fullScheme?.scheme_id, payoutFrequency])

  // Reset renewal investment fields when switching from Renewal to Fresh
  useEffect(() => {
    if (fdTransactionType === 'Fresh') {
      setRenewalInvestmentType('same')
      setRenewalAdditionalAmount('')
    }
  }, [fdTransactionType])

  // Infer days vs months from slabs for this payout frequency; auto-pick unit when only one exists
  useEffect(() => {
    if (!payoutFrequency) return
    const schemeToUse = fullScheme || scheme
    const slabs = schemeToUse?.rate_slabs
    if (!Array.isArray(slabs) || slabs.length === 0) {
      setTenureUnitAvailability({ hasDays: true, hasMonths: true })
      return
    }
    const norm = (s) => String(s ?? '').trim()
    const normalizeUnit = (u) => (String(u || 'months').trim().toLowerCase() === 'days' ? 'days' : 'months')
    const matchingSlabs = slabs.filter((slab) => {
      if (slab.is_active === false) return false
      const slabFreq = norm(slab.payout_frequency_type)
      const selectedFreq = norm(payoutFrequency)
      const matchesFrequency =
        slabFreq === selectedFreq ||
        (slabFreq && selectedFreq && slabFreq.toLowerCase() === selectedFreq.toLowerCase())
      return matchesFrequency
    })
    const hasDays = matchingSlabs.some((s) => normalizeUnit(s.tenure_unit) === 'days')
    const hasMonths = matchingSlabs.some((s) => normalizeUnit(s.tenure_unit) === 'months')
    setTenureUnitAvailability({ hasDays, hasMonths })

    if (skipAutoTenureFromSlabsRef.current) {
      skipAutoTenureFromSlabsRef.current = false
      return
    }
    if (hasDays && !hasMonths) setTenureUnit('days')
    else if (hasMonths && !hasDays) setTenureUnit('months')
  }, [fullScheme, scheme, payoutFrequency])

  // Extract available tenures from rate slabs based on payout frequency
  // Build quick-select options for both specific tenures and range slabs so all slabs are visible
  useEffect(() => {
    // Wait for payout frequency to be set (especially for cumulative schemes)
    if (!payoutFrequency) {
      setTenureQuickSelectOptions([])
      setAvailableRateSlabs([])
      return
    }

    // Use fullScheme instead of scheme to ensure we have rate_slabs
    const schemeToUse = fullScheme || scheme

    if (schemeToUse?.rate_slabs && Array.isArray(schemeToUse.rate_slabs) && schemeToUse.rate_slabs.length > 0) {
      const norm = (s) => String(s ?? '').trim()

      // Get all active rate slabs matching the payout frequency (normalize to avoid casing/whitespace mismatches)
      const matchingSlabs = schemeToUse.rate_slabs.filter(slab => {
        const isActive = slab.is_active !== false
        const slabFreq = norm(slab.payout_frequency_type)
        const selectedFreq = norm(payoutFrequency)
        const matchesFrequency = slabFreq === selectedFreq || (slabFreq && selectedFreq && slabFreq.toLowerCase() === selectedFreq.toLowerCase())
        return isActive && matchesFrequency
      })

      const normalizeUnit = (u) => (String(u || 'months').trim().toLowerCase() === 'days' ? 'days' : 'months')
      const selectedUnit = normalizeUnit(tenureUnit)
      const matchingSlabsForUnit = matchingSlabs.filter((slab) => normalizeUnit(slab.tenure_unit) === selectedUnit)

      // Store all matching slabs for validation (unit-aware)
      setAvailableRateSlabs(matchingSlabsForUnit)

      // Build quick-select options: specific tenures (min===max) as "12M"/"10D"; ranges as "0-60M"/"7-14D"
      const optionsMap = new Map() // value -> label to dedupe and keep order
      matchingSlabsForUnit.forEach(slab => {
        const min = selectedUnit === 'days' ? slab.tenure_min_days : slab.tenure_min_months
        const max = selectedUnit === 'days' ? slab.tenure_max_days : slab.tenure_max_months
        if (min == null || max == null) return
        if (min === max) {
          optionsMap.set(min, selectedUnit === 'days' ? `${min}D` : `${min}M`)
        } else {
          // Range slab: use min as value so user can type any value in range; label e.g. "0-60M" or "7-14D"
          optionsMap.set(`${min}-${max}`, selectedUnit === 'days' ? `${min}-${max}D` : `${min}-${max}M`)
        }
      })
      // Sort: numeric keys first (specific tenures), then range keys by min value
      const numericKeys = [...optionsMap.keys()].filter(k => typeof k === 'number').sort((a, b) => a - b)
      const rangeKeys = [...optionsMap.keys()].filter(k => typeof k === 'string').sort((a, b) => {
        const minA = parseInt(String(a).split('-')[0], 10)
        const minB = parseInt(String(b).split('-')[0], 10)
        return minA - minB
      })
      const options = []
      numericKeys.forEach(value => options.push({ value: value, label: optionsMap.get(value), isRange: false }))
      rangeKeys.forEach(key => {
        const [min, max] = String(key).split('-').map(Number)
        options.push({ value: min, label: optionsMap.get(key), isRange: true, rangeMax: max })
      })
      setTenureQuickSelectOptions(options)
    } else {
      setTenureQuickSelectOptions([])
      setAvailableRateSlabs([])
    }
  }, [fullScheme?.rate_slabs, payoutFrequency, fullScheme?.scheme_id, tenureUnit])

  useEffect(() => {
    calculateRate()
  }, [tenureUnit, tenureValue, payoutFrequency, seniorCitizen, women, renewal])

  useEffect(() => {
    if (bookingDate && tenureValue) {
      const date = new Date(bookingDate)
      const n = parseInt(tenureValue, 10)
      if (!Number.isFinite(n) || n <= 0) return
      if (tenureUnit === 'days') {
        date.setDate(date.getDate() + n)
      } else {
        date.setMonth(date.getMonth() + n)
      }
      setMaturityDate(date.toISOString().split('T')[0])
    }
  }, [bookingDate, tenureUnit, tenureValue])

  useEffect(() => {
    const principal = parseFloat(principalAmount)
    const n = parseInt(tenureValue, 10)
    if (!Number.isFinite(principal) || principal <= 0 || !Number.isFinite(n) || n <= 0) {
      setMaturityAmount(null)
      return
    }
    // For day-tenure, approximate year fraction for the maturity amount estimate.
    const years = tenureUnit === 'days' ? (n / 365) : (n / 12)
    // Cumulative: use effective annualized yield if available; fallback to total rate.
    if (fullScheme?.is_cumulative) {
      const annualYield = Number.isFinite(Number(effectiveYieldPa))
        ? Number(effectiveYieldPa)
        : Number(lockedInterestRatePa)
      if (!Number.isFinite(annualYield)) {
        setMaturityAmount(null)
        return
      }
      const amount = principal * Math.pow(1 + (annualYield / 100), years)
      setMaturityAmount(Math.round(amount * 100) / 100)
      return
    }
    // Non-cumulative: simple accrual estimate for stored maturity amount.
    const annualRate = Number(lockedInterestRatePa)
    if (!Number.isFinite(annualRate)) {
      setMaturityAmount(null)
      return
    }
    const amount = principal + (principal * (annualRate / 100) * years)
    setMaturityAmount(Math.round(amount * 100) / 100)
  }, [principalAmount, tenureUnit, tenureValue, effectiveYieldPa, lockedInterestRatePa, fullScheme?.is_cumulative])

  const calculateRate = async () => {
    const schemeToUse = fullScheme || scheme
    if (!tenureValue || !payoutFrequency || !token || !schemeToUse?.scheme_id) {
      setRateError(null)
      setRateCalculation(null)
      return
    }

    setLoading(true)
    setRateError(null) // Clear previous errors
    try {
      const issuer_key = issuer?._key || issuer?.issuer_key
      const result = await api.calculateFDRate(token, {
        issuer_key: issuer_key,
        scheme_id: schemeToUse.scheme_id,
        tenure_unit: tenureUnit,
        tenure_value: parseInt(tenureValue),
        // backward compatibility for older backend deployments (months only)
        tenure_months: tenureUnit === 'months' ? parseInt(tenureValue) : undefined,
        payout_frequency: payoutFrequency,
        senior_citizen: seniorCitizen,
        women: women,
        renewal: renewal
      })
      
      setRateCalculation(result)
      setLockedInterestRatePa(result.total_rate_pa)
      setEffectiveYieldPa(result.effective_yield_pa || result.total_rate_pa)
      setRateError(null) // Clear error on success
      
      // Intentionally no expected maturity/payout calculations here:
      // these values are not shown for FD.
    } catch (error) {
      console.error('Failed to calculate rate:', error)
      setRateCalculation(null)
      setLockedInterestRatePa(null)
      // Set user-friendly error message
      const errorMessage = error.message || error.error || error.detail || String(error)
      if (errorMessage.includes('No matching rate slab') || errorMessage.includes('rate slab')) {
        setRateError(`No rate slab found for ${tenureValue} ${tenureUnit} with ${payoutFrequency} payout frequency. Please select a different tenure.`)
      } else {
        setRateError('Failed to calculate interest rate. Please check your inputs.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (principalAmount) calculateRate()
  }, [principalAmount])

  const schemeToUse = fullScheme || scheme

  const matchedSlab = useMemo(() => {
    const sch = fullScheme || scheme
    const tv = parseInt(tenureValue, 10)
    return findMatchingFdSlab({
      slabs: sch?.rate_slabs || [],
      tenure_unit: tenureUnit,
      tenure_value: tv,
      payout_frequency: payoutFrequency
    })
  }, [fullScheme, scheme, tenureUnit, tenureValue, payoutFrequency])

  const displayBonusesBps = useMemo(() => {
    const sch = fullScheme || scheme
    if (rateCalculation?.bonuses_bps) return rateCalculation.bonuses_bps
    if (matchedSlab) return getEffectiveBonusesBps(matchedSlab, sch)
    return {
      senior_citizen: sch?.senior_citizen_bonus_bps ?? 0,
      women: sch?.women_bonus_bps ?? 0,
      renewal: sch?.renewal_bonus_bps ?? 0
    }
  }, [rateCalculation?.bonuses_bps, matchedSlab, fullScheme, scheme])

  const displaySlabId = rateCalculation?.slab ?? matchedSlab?.slab_id ?? null
  const showTenurePayoutHint = !String(tenureValue || '').trim() || !payoutFrequency

  const handleNext = () => {
    const issuer_key = issuer?._key || issuer?.issuer_key
    const tv = parseInt(tenureValue, 10)
    const fdData = {
      fd_issuer_key: issuer_key,
      fd_issuer_name: issuer.short_name,
      fd_issuer_type: issuer.type,
      fd_scheme_id: schemeToUse.scheme_id,
      fd_scheme_name: schemeToUse.scheme_name,
      fd_is_cumulative: schemeToUse.is_cumulative,
      fd_deposit_amount: parseFloat(principalAmount),
      fd_tenure_unit: tenureUnit,
      fd_tenure_value: tv,
      // legacy for months-based receipts
      fd_tenure_months: tenureUnit === 'months' ? tv : null,
      fd_payout_frequency: payoutFrequency,
      fd_booking_date: bookingDate,
      fd_locked_interest_rate_pa: lockedInterestRatePa,
      fd_effective_yield_pa: effectiveYieldPa,
      fd_maturity_amount: maturityAmount,
      fd_maturity_date: maturityDate,
      fd_base_rate_pa: rateCalculation?.base_rate_pa,
      fd_senior_citizen_bonus: rateCalculation?.bonuses?.senior_citizen,
      fd_women_bonus: rateCalculation?.bonuses?.women,
      fd_renewal_bonus: rateCalculation?.bonuses?.renewal,
      fd_tds_applicable: schemeToUse.tds_applicable,
      fd_form_121: (schemeToUse.show_form121_option ?? schemeToUse.show_form15g15h_option) && form15g15h,
      fd_form_15g_15h: (schemeToUse.show_form121_option ?? schemeToUse.show_form15g15h_option) && form15g15h,
      fd_application_number: applicationNumber,
      fd_transaction_type: fdTransactionType, // Fresh or Renewal
      fd_renewal_investment_type: fdTransactionType === 'Renewal' ? renewalInvestmentType : null,
      fd_renewal_additional_amount: fdTransactionType === 'Renewal' && renewalAdditionalAmount ? parseFloat(renewalAdditionalAmount) : null
    }
    fdData._formState = { principalAmount, tenureUnit, tenureValue, payoutFrequency, bookingDate, seniorCitizen, women, renewal, form15g15h, form121: form15g15h, applicationNumber, fdTransactionType, renewalInvestmentType, renewalAdditionalAmount }
    onNext(fdData)
  }

  const canProceed = () => {
    // Use fullScheme if available, otherwise fallback to scheme
    const schemeToUse = fullScheme || scheme
    
    // Basic field validation
    if (!principalAmount || !tenureValue || !payoutFrequency || !applicationNumber) return false
    
    // Amount validation
    const minAmount = schemeToUse?.min_amount || issuer?.min_deposit_amount || 0
    if (parseFloat(principalAmount) < minAmount) return false
    if (issuer?.max_deposit_amount && parseFloat(principalAmount) > issuer.max_deposit_amount) return false
    
    // Scheme validation
    if (!schemeToUse) return false
    
    // Basic tenure range validation (months-only at scheme level)
    const tenure = parseInt(tenureValue)
    if (tenureUnit === 'months') {
      if (tenure < schemeToUse.min_tenure_months) return false
      if (tenure > schemeToUse.max_tenure_months) return false
    }
    
    // CRITICAL: Validate that a rate slab exists for this tenure (check both specific and ranges)
    if (availableRateSlabs.length > 0) {
      const hasMatchingSlab = availableRateSlabs.some(slab => {
        const slabUnit = String(slab.tenure_unit || 'months').toLowerCase() === 'days' ? 'days' : 'months'
        if (slabUnit !== tenureUnit) return false
        if (tenureUnit === 'days') return tenure >= slab.tenure_min_days && tenure <= slab.tenure_max_days
        return tenure >= slab.tenure_min_months && tenure <= slab.tenure_max_months
      })
      if (!hasMatchingSlab) {
        return false // No rate slab covers this tenure
      }
    }
    
    // Check if rate calculation was successful (additional validation)
    if (!rateCalculation || !rateCalculation.total_rate_pa) return false
    
    // Renewal investment validation
    if (fdTransactionType === 'Renewal') {
      if (renewalInvestmentType === 'increased' || renewalInvestmentType === 'decreased') {
        if (!renewalAdditionalAmount || parseFloat(renewalAdditionalAmount) <= 0) return false
        if (renewalInvestmentType === 'decreased' && parseFloat(renewalAdditionalAmount) > parseFloat(principalAmount)) return false
      }
    }
    
    // Don't allow proceeding if rate is still loading
    if (loading) return false
    
    return true
  }

  return (
    <div>
      <h3 className="mt-0 text-lg font-semibold text-gray-900 dark:text-gray-100">{isGovtScheme ? 'Government Scheme Booking Details' : 'FD Booking Details'}</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{isGovtScheme ? 'Enter scheme details and review calculation' : 'Enter deposit details and review calculation'}</p>

      <div className="space-y-6">
        {/* Booking Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Booking Date <span className="text-red-500">*</span>
          </label>
          <DatePickerInput
            value={bookingDate}
            onChange={(v) => setBookingDate(v)}
            max={todayYyyyMmDd}
            inputClassName="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
            {isGovtScheme ? 'Scheme rate is locked as of this date' : 'Rate is locked as of this date'}
          </p>
        </div>

        {/* Application/FD or Application/Scheme Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {isGovtScheme ? 'Application/Scheme Number' : 'Application/FD Number'} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={applicationNumber}
            onChange={(e) => setApplicationNumber(e.target.value)}
            placeholder={isGovtScheme ? 'Enter application/scheme number' : 'Enter application/FD number'}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent"
            required
          />
        </div>

        {/* Principal / Deposit Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {isGovtScheme ? 'Deposit Amount (₹)' : 'Deposit Amount (Principal) (₹)'} <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={principalAmount}
            onChange={(e) => setPrincipalAmount(e.target.value)}
            onWheel={blockWheelOnNumberInput}
            placeholder={isGovtScheme ? 'Enter deposit amount' : 'Enter deposit amount'}
            min={(scheme?.min_amount || issuer?.min_deposit_amount) ?? 0}
            max={issuer?.max_deposit_amount || undefined}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Min: ₹{((scheme?.min_amount || issuer?.min_deposit_amount) ?? 0).toLocaleString()}
            {issuer?.max_deposit_amount && <> | Max: ₹{issuer.max_deposit_amount.toLocaleString()}</>}
          </p>
        </div>

        {/* Payout Frequency */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Payout Frequency <span className="text-red-500">*</span>
            {scheme?.is_cumulative && (
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">(Fixed for Cumulative)</span>
            )}
          </label>
          <select
            value={payoutFrequency}
            onChange={(e) => {
              setPayoutFrequency(e.target.value)
              setTenureValue('')
            }}
            disabled={scheme?.is_cumulative}
            className={`w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent ${
              scheme?.is_cumulative ? 'opacity-60 cursor-not-allowed' : ''
            }`}
          >
            <option value="">Select frequency...</option>
            {scheme?.payout_frequency_type?.map(freq => (
              <option key={freq} value={freq}>{freq}</option>
            ))}
          </select>
          {scheme?.is_cumulative && (
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              Cumulative schemes payout only at maturity
            </p>
          )}
        </div>

        {/* Tenure */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            {isGovtScheme ? 'Scheme Tenure' : 'Tenure'}{' '}
            {tenureUnitAvailability.hasDays && tenureUnitAvailability.hasMonths
              ? ''
              : tenureUnitAvailability.hasDays
                ? '(days)'
                : tenureUnitAvailability.hasMonths
                  ? '(months)'
                  : ''}{' '}
            <span className="text-red-500">*</span>
          </label>

          {tenureUnitAvailability.hasDays && tenureUnitAvailability.hasMonths ? (
            <div className="mb-2 flex items-center gap-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="fdTenureUnit"
                  value="months"
                  checked={tenureUnit === 'months'}
                  onChange={(e) => setTenureUnit(e.target.value)}
                  className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Months</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="fdTenureUnit"
                  value="days"
                  checked={tenureUnit === 'days'}
                  onChange={(e) => setTenureUnit(e.target.value)}
                  className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Days</span>
              </label>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                (rate slabs include both day and month bands)
              </span>
            </div>
          ) : !tenureUnitAvailability.hasDays && !tenureUnitAvailability.hasMonths ? (
            <div className="mb-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
              No rate slabs for this payout frequency. Choose another frequency or update scheme slabs.
            </div>
          ) : (
            <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
              Rate slabs for this scheme use{' '}
              <strong className="text-gray-700 dark:text-gray-300">
                {tenureUnitAvailability.hasDays ? 'days' : 'months'}
              </strong>{' '}
              only.
            </p>
          )}
          
          {/* Show all available tenures as quick-select buttons (specific + range slabs) */}
          {tenureQuickSelectOptions.length > 0 && tenureQuickSelectOptions.length <= 40 && (
            <div className="mb-2 flex flex-wrap gap-2">
              {tenureQuickSelectOptions.map((opt, idx) => {
                const isSelected = opt.isRange
                  ? (tenureValue && parseInt(tenureValue) >= opt.value && parseInt(tenureValue) <= (opt.rangeMax ?? opt.value))
                  : parseInt(tenureValue) === opt.value
                return (
                  <button
                    key={opt.isRange ? `range-${opt.value}-${opt.rangeMax}-${idx}` : `specific-${opt.value}`}
                    type="button"
                    onClick={() => setTenureValue(opt.value.toString())}
                    className={`px-3 py-1 text-xs rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
          )}
          
          <input
            type="number"
            value={tenureValue}
            onChange={(e) => setTenureValue(e.target.value)}
            onWheel={blockWheelOnNumberInput}
            placeholder={isGovtScheme ? 'Enter scheme tenure' : 'Enter tenure'}
            min={1}
            className={`w-full px-4 py-3 border rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent ${
              tenureValue && availableRateSlabs.length > 0 && !availableRateSlabs.some(slab => {
                const tenure = parseInt(tenureValue)
                const slabUnit = String(slab.tenure_unit || 'months').toLowerCase() === 'days' ? 'days' : 'months'
                if (slabUnit !== tenureUnit) return false
                return tenureUnit === 'days'
                  ? (tenure >= slab.tenure_min_days && tenure <= slab.tenure_max_days)
                  : (tenure >= slab.tenure_min_months && tenure <= slab.tenure_max_months)
              })
                ? 'border-red-500 dark:border-red-500'
                : 'border-gray-300 dark:border-gray-600'
            }`}
          />
          
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {tenureQuickSelectOptions.length > 0 ? (
              <>
                Available tenures: {tenureQuickSelectOptions.map(o => o.label).join(', ')}
                {tenureQuickSelectOptions.length <= 40 && ' (click buttons above)'}
                {tenureQuickSelectOptions.some(o => o.isRange) && (
                  <span className="block mt-1">For range slabs, enter any value within the range after selecting.</span>
                )}
              </>
            ) : availableRateSlabs.length > 0 ? (
              <>
                Available ranges: {availableRateSlabs.map(slab =>
                  tenureUnit === 'days'
                    ? (slab.tenure_min_days === slab.tenure_max_days ? `${slab.tenure_min_days}D` : `${slab.tenure_min_days}-${slab.tenure_max_days}D`)
                    : (slab.tenure_min_months === slab.tenure_max_months ? `${slab.tenure_min_months}M` : `${slab.tenure_min_months}-${slab.tenure_max_months}M`)
                ).join(', ')}
              </>
            ) : scheme?.min_tenure_months != null && scheme?.max_tenure_months != null ? (
              <>
                Range: {scheme.min_tenure_months} - {scheme.max_tenure_months} months ({Math.floor(scheme.min_tenure_months/12)} - {Math.floor(scheme.max_tenure_months/12)} years)
              </>
            ) : null}
          </p>
          
          {/* Show error if tenure is not covered by any available slab */}
          {tenureValue && availableRateSlabs.length > 0 && !availableRateSlabs.some(slab => {
            const tenure = parseInt(tenureValue)
            const slabUnit = String(slab.tenure_unit || 'months').toLowerCase() === 'days' ? 'days' : 'months'
            if (slabUnit !== tenureUnit) return false
            return tenureUnit === 'days'
              ? (tenure >= slab.tenure_min_days && tenure <= slab.tenure_max_days)
              : (tenure >= slab.tenure_min_months && tenure <= slab.tenure_max_months)
          }) && (
            <p className="text-xs text-red-600 dark:text-red-400 mt-1">
              ⚠️ No rate slab available for {tenureValue} {tenureUnit}. Please enter a tenure within the available ranges.
            </p>
          )}
          
          {/* Show rate calculation error */}
          {rateError && (
            <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">
                ⚠️ {rateError}
              </p>
            </div>
          )}
        </div>

        {/* Transaction Type (Fresh/Renewal) */}
        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Transaction Type <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center space-x-4">
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="fdTransactionType"
                value="Fresh"
                checked={fdTransactionType === 'Fresh'}
                onChange={(e) => setFdTransactionType(e.target.value)}
                className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Fresh</span>
            </label>
            <label className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="fdTransactionType"
                value="Renewal"
                checked={fdTransactionType === 'Renewal'}
                onChange={(e) => setFdTransactionType(e.target.value)}
                className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Renewal</span>
            </label>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            {isGovtScheme ? 'Select whether this is a fresh scheme or renewal of an existing scheme (for reporting and filtering)' : 'Select whether this is a fresh FD or renewal of an existing FD (for reporting and filtering)'}
          </p>
        </div>

        {/* Renewal Investment Options - Only show when Renewal is selected */}
        {fdTransactionType === 'Renewal' && (
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Renewal Investment Option <span className="text-red-500">*</span>
            </label>
            <div className="space-y-3">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="renewalInvestmentType"
                  value="same"
                  checked={renewalInvestmentType === 'same'}
                  onChange={(e) => {
                    setRenewalInvestmentType(e.target.value)
                    setRenewalAdditionalAmount('')
                  }}
                  className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Same Amount (Renew with existing principal)</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="renewalInvestmentType"
                  value="increased"
                  checked={renewalInvestmentType === 'increased'}
                  onChange={(e) => setRenewalInvestmentType(e.target.value)}
                  className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Increased Amount (Add additional investment)</span>
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="renewalInvestmentType"
                  value="decreased"
                  checked={renewalInvestmentType === 'decreased'}
                  onChange={(e) => setRenewalInvestmentType(e.target.value)}
                  className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300"
                />
                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Decreased Amount (Withdraw partial amount)</span>
              </label>
            </div>
            
            {/* Additional Amount Input for Increased/Decreased */}
            {(renewalInvestmentType === 'increased' || renewalInvestmentType === 'decreased') && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {renewalInvestmentType === 'increased' ? 'Additional Investment Amount' : 'Withdrawal Amount'} (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={renewalAdditionalAmount}
                  onChange={(e) => setRenewalAdditionalAmount(e.target.value)}
                  onWheel={blockWheelOnNumberInput}
                  placeholder={`Enter ${renewalInvestmentType === 'increased' ? 'additional' : 'withdrawal'} amount`}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
                {renewalInvestmentType === 'increased' && renewalAdditionalAmount && principalAmount && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                    Total Renewal Amount: ₹{(parseFloat(principalAmount) + parseFloat(renewalAdditionalAmount || 0)).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                )}
                {renewalInvestmentType === 'decreased' && renewalAdditionalAmount && principalAmount && parseFloat(renewalAdditionalAmount) > parseFloat(principalAmount) && (
                  <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                    ⚠️ Withdrawal amount cannot exceed principal amount
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bonuses — API bonuses_bps first; else client slab match; else scheme defaults */}
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Bonus Eligibility</h4>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={seniorCitizen}
                onChange={(e) => setSeniorCitizen(e.target.checked)}
                className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Senior Citizen (60+ years) (+{(Number(displayBonusesBps.senior_citizen) / 100).toFixed(2)}%)
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={women}
                onChange={(e) => setWomen(e.target.checked)}
                className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Women Depositor (+{(Number(displayBonusesBps.women) / 100).toFixed(2)}%)
              </span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={renewal}
                onChange={(e) => setRenewal(e.target.checked)}
                className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                Renewal/Existing Customer (+{(Number(displayBonusesBps.renewal) / 100).toFixed(2)}%)
              </span>
            </label>
          </div>
          {displaySlabId && (
            <p className="mt-3 text-xs text-gray-600 dark:text-gray-400">
              Bonus increments apply to this booking&apos;s rate slab:{' '}
              <span className="font-semibold text-gray-800 dark:text-gray-200">{displaySlabId}</span>.
            </p>
          )}
          {showTenurePayoutHint && (
            <p className="mt-2 text-xs text-gray-500 dark:text-gray-500">
              Select tenure and payout to see slab-specific bonus amounts (if any).
            </p>
          )}
        </div>

        {/* Interest / maturity summary */}
        {(lockedInterestRatePa != null || maturityAmount != null || maturityDate) && (
          <div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-lg border border-emerald-200 dark:border-emerald-800">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Interest & Maturity</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Interest rate (p.a.)</span>
                <div className="font-semibold text-gray-900 dark:text-white">
                  {lockedInterestRatePa != null ? `${Number(lockedInterestRatePa).toFixed(2)}%` : '—'}
                </div>
              </div>
              {effectiveYieldPa != null && (
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Effective yield (p.a.)</span>
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {`${Number(effectiveYieldPa).toFixed(2)}%`}
                  </div>
                </div>
              )}
              <div>
                <span className="text-gray-600 dark:text-gray-400">Maturity date</span>
                <div className="font-semibold text-gray-900 dark:text-white">{maturityDate || '—'}</div>
              </div>
            </div>
          </div>
        )}

        {/* TDS */}
        {scheme.tds_applicable && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-900 dark:text-white">TDS Applicable</span>
              <span className="text-xs text-gray-600 dark:text-gray-400">TDS will be deducted on interest as per Income Tax rules</span>
            </div>
            {(scheme.show_form121_option ?? scheme.show_form15g15h_option) && (
              <label className="flex items-center mt-3">
                <input
                  type="checkbox"
                  checked={form15g15h}
                  onChange={(e) => setForm15g15h(e.target.checked)}
                  className="w-4 h-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                />
                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Form 121 Declaration Submitted</span>
              </label>
            )}
          </div>
        )}
      </div>

      <div className="actions" style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button onClick={onBack} className="appearance-none border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2.5 sm:px-5 sm:py-3 bg-white/85 dark:bg-gray-800/85 font-bold text-gray-900 dark:text-gray-100 hover:bg-white dark:hover:bg-gray-800 transition-colors text-sm sm:text-base">
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={!canProceed()}
          className="appearance-none border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2.5 sm:px-5 sm:py-3 font-bold bg-gradient-to-b from-white to-gray-50 dark:from-gray-800 dark:to-gray-700 text-gray-900 dark:text-gray-100 cursor-pointer hover:shadow-md transition-shadow disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
        >
          Continue
        </button>
      </div>
    </div>
  )
}
