import assert from 'node:assert/strict'

import {
  defaultCurrentMonthDateRange,
  defaultDateRange,
  getInitialReportFilters,
  getReportMeta
} from './report-meta.js'

const meta = getReportMeta('fd-maturity')

assert.equal(meta.title, 'Maturity Report')
assert.match(meta.description, /all product maturity/i)
assert.equal(meta.dateBasisOptions[0].label, 'Maturity date')

const customerMeta = getReportMeta('customer-detail')
assert.equal(customerMeta.title, 'Customer Detail Report')
assert.equal(customerMeta.filterProfile, 'customerDetail')

const paymentMeta = getReportMeta('payment-mode')
assert.equal(paymentMeta.title, 'Payment Mode for Receipts')
assert.equal(paymentMeta.filterProfile, 'fullReceipt')

const loginMeta = getReportMeta('user-login')
assert.equal(loginMeta.filterProfile, 'adminUsers')
assert.deepEqual(loginMeta.roles, ['admin'])

const { from, to } = defaultDateRange()
const year = new Date().getFullYear()
assert.equal(from, `${year}-01-01`)
assert.match(to, /^\d{4}-\d{2}-\d{2}$/)

const thisMonth = defaultCurrentMonthDateRange()
const misTxInit = getInitialReportFilters('mis-transactions')
assert.equal(misTxInit.from, thisMonth.from)
assert.equal(misTxInit.to, thisMonth.to)

const misSummaryInit = getInitialReportFilters('mis-summary')
assert.equal(misSummaryInit.from, from)
assert.equal(misSummaryInit.to, to)

console.log('[Frontend] report meta tests passed')
