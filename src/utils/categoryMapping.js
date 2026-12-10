import { getAmcCategoryById } from '../data/mf_amc_categories'

/**
 * Map product category codes to display names
 */
export const categoryDisplayNames = {
  MF: 'Mutual Funds',
  SIF: 'Mutual Funds',
  PMS: 'Mutual Funds',
  AIF: 'Mutual Funds',
  GIFT_CITY_FUNDS: 'Mutual Funds',
  FD: 'Fixed Deposit',
  INS: 'Insurance',
  BOND: 'Bonds',
  NCD: 'NCD',
  GOVT_FD: 'Government Schemes',
  MISC: 'Misc Transactions',
  Other: 'Other',
}

const MF_FAMILY = new Set(['MF', 'SIF', 'PMS', 'AIF', 'GIFT_CITY_FUNDS'])

/**
 * Get display name for a category code
 * @param {string} categoryCode - The category code (MF, FD, INS, BOND, NCD, GOVT_FD, MISC)
 * @returns {string} The display name
 */
export function getCategoryDisplayName(categoryCode) {
  if (!categoryCode) return 'N/A'
  return categoryDisplayNames[categoryCode] || categoryCode
}

export function isNcdReceipt(receipt) {
  if (!receipt) return false
  const pc = String(receipt.product_category || receipt.product?.category || '').trim().toUpperCase()
  if (pc === 'NCD') return true
  if (pc !== 'BOND') return false
  const issuerType = String(
    receipt.bond_issuer_type ??
    receipt.product_details?.bond?.issuer?.type ??
    receipt.issuer_category ??
    ''
  ).trim().toLowerCase()
  if (issuerType === 'ncd') return true
  const cat = String(receipt.bond_category ?? receipt.product_details?.bond?.scheme?.category ?? '').trim()
  const sub = String(receipt.bond_sub_category ?? receipt.product_details?.bond?.scheme?.sub_category ?? '').trim()
  const scheme = String(receipt.bond_scheme_name ?? receipt.product_details?.bond?.scheme?.name ?? receipt.scheme_name ?? '').trim()
  return /\bncd\b/i.test(cat) || /\bncd\b/i.test(sub) || /\bncd\b/i.test(scheme)
}

/**
 * Product line for history / preview when mf_amc_category refines regulatory bucket (AIF, SIF, etc.)
 * or when a BOND receipt is specifically an NCD.
 * @param {Record<string, unknown>|null|undefined} receipt
 */
export function getReceiptProductCategoryLabel(receipt) {
  if (!receipt) return 'N/A'
  const pc = receipt.product_category
  const sub =
    receipt.mf_amc_category ??
    receipt.mf_details?.amc_category ??
    receipt.product_details?.mf?.amc_category ??
    null
  if (MF_FAMILY.has(String(pc)) && sub && sub !== 'MF') {
    return `Mutual Funds (${getAmcCategoryById(sub).label})`
  }
  if (MF_FAMILY.has(String(pc))) {
    return 'Mutual Funds'
  }
  if (isNcdReceipt(receipt)) {
    return 'NCD'
  }
  return getCategoryDisplayName(pc)
}

