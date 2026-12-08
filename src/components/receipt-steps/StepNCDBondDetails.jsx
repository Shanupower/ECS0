import React, { useState, useEffect } from 'react'
import DatePickerInput from '../ui/DatePickerInput.jsx'
import { blockWheelOnNumberInput } from '../../utils/blockWheelOnNumberInput.js'
import { computeBondMaturityDate } from '../../utils/bondMaturity.js'

export default function StepNCDBondDetails({ onBack, onNext, token, issuer, scheme, initialData, receiptDate }) {
  const todayYyyyMmDd = new Date().toISOString().split('T')[0]
  const effectiveReceiptDate = receiptDate || todayYyyyMmDd
  const [transactionType, setTransactionType] = useState(initialData?.transactionType || 'Purchase')
  const [numberOfUnits, setNumberOfUnits] = useState(initialData?.numberOfUnits || '')
  const [investmentAmount, setInvestmentAmount] = useState(initialData?.investmentAmount || '')
  const [transactionDate, setTransactionDate] = useState(initialData?.transactionDate || todayYyyyMmDd)
  const [applicationNumber, setApplicationNumber] = useState(initialData?.applicationNumber || '')
  const [form15g15h, setForm15g15h] = useState(initialData?.form121 ?? initialData?.form15g15h ?? false)
  const [tenureMonths, setTenureMonths] = useState(
    initialData?.bond_tenure_months != null && initialData?.bond_tenure_months !== ''
      ? String(initialData.bond_tenure_months)
      : initialData?._formState?.tenureMonths || ''
  )

  useEffect(() => {
    if (scheme?.tenure_months == null || scheme?.tenure_months === '') return
    setTenureMonths((prev) => (prev === '' ? String(scheme.tenure_months) : prev))
  }, [scheme?.scheme_id, scheme?.tenure_months])

  const isNCD = issuer?.type === 'NCD' || issuer?.type?.toUpperCase() === 'NCD'
  const unitLabel = isNCD ? 'NCDs' : 'Bonds'
  const amountLocked = !!(scheme?.face_value && numberOfUnits && parseFloat(numberOfUnits) > 0)

  const handleUnitsChange = (e) => {
    const val = e.target.value
    setNumberOfUnits(val)
    if (scheme?.face_value && val) {
      const amount = parseFloat(val) * scheme.face_value
      setInvestmentAmount(amount.toString())
    } else if (!val) {
      setInvestmentAmount('')
    }
  }

  const resolvedTenureMonths =
    tenureMonths !== '' && tenureMonths != null
      ? Number(tenureMonths)
      : (scheme?.tenure_months != null && scheme?.tenure_months !== '' ? Number(scheme.tenure_months) : null)
  const computedMaturityDate = computeBondMaturityDate(effectiveReceiptDate, resolvedTenureMonths)

  const handleNext = () => {
    const issuer_key = issuer?._key || issuer?.issuer_key
    const bondData = {
      bond_issuer_key: issuer_key,
      bond_issuer_name: issuer.short_name,
      bond_issuer_type: issuer.type,
      bond_scheme_id: scheme.scheme_id,
      bond_scheme_name: scheme.scheme_name,
      bond_category: scheme.category,
      bond_sub_category: scheme.sub_category,
      bond_isin: scheme.isin,
      bond_coupon_rate: scheme.coupon_rate,
      bond_face_value: scheme.face_value,
      bond_issue_date: scheme.issue_date,
      bond_maturity_date: computedMaturityDate || scheme.maturity_date || null,
      bond_tenure_months:
        resolvedTenureMonths != null && Number.isFinite(resolvedTenureMonths) && resolvedTenureMonths > 0
          ? resolvedTenureMonths
          : null,
      bond_transaction_type: transactionType,
      bond_number_of_units: numberOfUnits ? parseFloat(numberOfUnits) : null,
      bond_investment_amount: investmentAmount ? parseFloat(investmentAmount) : null,
      bond_transaction_date: transactionDate,
      bond_application_number: applicationNumber,
      bond_form_121: form15g15h,
      bond_form_15g_15h: form15g15h
    }
    bondData._formState = { transactionType, numberOfUnits, investmentAmount, transactionDate, applicationNumber, form15g15h, form121: form15g15h, tenureMonths }
    onNext(bondData)
  }

  const canProceed = () => {
    if (!transactionType || !transactionDate || !applicationNumber) return false

    if (transactionType === 'Purchase') {
      if (!numberOfUnits && !investmentAmount) return false
      if (numberOfUnits && parseFloat(numberOfUnits) <= 0) return false
      if (investmentAmount && parseFloat(investmentAmount) <= 0) return false

      if (scheme?.min_investment && investmentAmount && parseFloat(investmentAmount) < scheme.min_investment) {
        return false
      }
    } else if (transactionType === 'Redemption') {
      if (!numberOfUnits || parseFloat(numberOfUnits) <= 0) return false
    }

    return true
  }

  return (
    <div>
      <h3 className="mt-0 text-lg font-semibold text-gray-900 dark:text-gray-100">NCD/Bond Transaction Details</h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Enter transaction details</p>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Transaction Type <span className="text-red-500">*</span>
          </label>
          <select
            value={transactionType}
            onChange={(e) => setTransactionType(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="Purchase">Purchase</option>
            <option value="Redemption">Redemption</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Transaction Date <span className="text-red-500">*</span>
          </label>
          <DatePickerInput
            value={transactionDate}
            onChange={(v) => setTransactionDate(v)}
            max={todayYyyyMmDd}
            inputClassName="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            ariaLabel="Transaction date"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tenure (months)
          </label>
          <input
            type="number"
            min={0}
            step={1}
            value={tenureMonths}
            onChange={(e) => setTenureMonths(e.target.value)}
            onWheel={blockWheelOnNumberInput}
            placeholder="e.g. 36"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {computedMaturityDate && (
            <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
              Calculated Maturity Date (from receipt date {effectiveReceiptDate}):{' '}
              <span className="font-semibold text-gray-900 dark:text-gray-100">{computedMaturityDate}</span>
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Application Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={applicationNumber}
            onChange={(e) => setApplicationNumber(e.target.value)}
            placeholder="Enter application number"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Number of {unitLabel} {transactionType === 'Redemption' && <span className="text-red-500">*</span>}
            {transactionType === 'Purchase' && scheme?.face_value && (
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                (Face Value: ₹{scheme.face_value.toLocaleString()})
              </span>
            )}
          </label>
          <input
            type="number"
            value={numberOfUnits}
            onChange={handleUnitsChange}
            onWheel={blockWheelOnNumberInput}
            placeholder={`Enter number of ${unitLabel.toLowerCase()}`}
            min="0"
            step="1"
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={transactionType === 'Redemption'}
          />
          {scheme?.face_value && numberOfUnits && (
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              Calculated Amount: ₹{(parseFloat(numberOfUnits || 0) * scheme.face_value).toLocaleString()}
            </p>
          )}
        </div>

        {transactionType === 'Purchase' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Investment Amount (₹) <span className="text-red-500">*</span>
              {amountLocked && (
                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">(Auto-calculated from units × face value)</span>
              )}
            </label>
            <input
              type="number"
              value={investmentAmount}
              readOnly={amountLocked}
              onChange={amountLocked ? undefined : (e) => setInvestmentAmount(e.target.value)}
              onWheel={blockWheelOnNumberInput}
              placeholder="Enter investment amount"
              min={scheme?.min_investment || 0}
              className={`w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                amountLocked
                  ? 'bg-gray-50 dark:bg-gray-900/50 cursor-not-allowed'
                  : 'bg-white dark:bg-gray-800'
              }`}
            />
            {scheme?.min_investment && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Min Investment: ₹{scheme.min_investment.toLocaleString()}
              </p>
            )}
          </div>
        )}

        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border-2 border-blue-300 dark:border-blue-700">
          <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Scheme Details</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {(scheme?.category || scheme?.sub_category) && (
              <div className="col-span-2">
                <div className="text-xs text-gray-600 dark:text-gray-400">Category</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">
                  {scheme.category && <span>{scheme.category}</span>}
                  {scheme.category && scheme.sub_category && <span className="mx-1">•</span>}
                  {scheme.sub_category && <span>{scheme.sub_category}</span>}
                </div>
              </div>
            )}
            {scheme?.isin && (
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400">ISIN</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">{scheme.isin}</div>
              </div>
            )}
            {scheme?.coupon_rate !== undefined && (
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Coupon Rate</div>
                <div className="text-base font-semibold text-blue-600 dark:text-blue-400">{scheme.coupon_rate}% p.a.</div>
              </div>
            )}
            {scheme?.face_value && (
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Face Value</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">₹{scheme.face_value.toLocaleString()}</div>
              </div>
            )}
            {scheme?.tenure_months != null && scheme?.tenure_months !== '' && (
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Tenure (months)</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">{scheme.tenure_months}</div>
              </div>
            )}
            {scheme?.listing_status && (
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Listing Status</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">{scheme.listing_status}</div>
              </div>
            )}
            {scheme?.credit_rating && (
              <div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Credit Rating</div>
                <div className="text-base font-semibold text-gray-900 dark:text-white">{scheme.credit_rating}</div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">TDS Information</span>
            <span className="text-xs text-gray-600 dark:text-gray-400">TDS may be applicable on interest income</span>
          </div>
          <label className="flex items-center mt-3">
            <input
              type="checkbox"
              checked={form15g15h}
              onChange={(e) => setForm15g15h(e.target.checked)}
              className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Form 121 Declaration Submitted</span>
          </label>
        </div>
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
