/**
 * Category-aware effective investment amount for display and edit prefill.
 * FD/GOVT_FD: prefer FD deposit fields so MF transaction.amount does not override deposit.
 */
function asFiniteNumber(v) {
  if (v === undefined || v === null || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

export function effectiveInvestmentAmountForReceipt(receipt) {
  if (!receipt) return null
  const cat = String(receipt.product_category || '').toUpperCase()
  const nestedFd = receipt.product_details?.fd?.deposit?.amount

  if (cat === 'FD' || cat === 'GOVT_FD') {
    return (
      asFiniteNumber(receipt.fd_deposit_amount) ??
      asFiniteNumber(nestedFd) ??
      asFiniteNumber(receipt.investment_amount) ??
      asFiniteNumber(receipt.investmentAmount)
    )
  }

  const txnType = String(receipt.txn_type || receipt.transaction_type || receipt.mode || '').trim().toUpperCase()
  const isStp = txnType === 'STP' || Boolean(receipt.stp_target_scheme_name || receipt.stp_frequency || receipt.transaction?.stp)

  if (isStp) {
    const stpOriginal =
      asFiniteNumber(receipt.stp_original_amount) ??
      asFiniteNumber(receipt.stpOriginalAmount) ??
      asFiniteNumber(receipt.transaction?.stp?.original_amount)
    if (stpOriginal != null && stpOriginal > 0) {
      return stpOriginal
    }
  }

  return (
    asFiniteNumber(receipt.investment_amount) ??
    asFiniteNumber(receipt.investmentAmount) ??
    asFiniteNumber(receipt.stp_original_amount) ??
    asFiniteNumber(receipt.fd_deposit_amount) ??
    asFiniteNumber(nestedFd)
  )
}
