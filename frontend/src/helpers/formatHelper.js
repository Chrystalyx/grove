import { formatInvoiceDate, calculatePaymentTerms } from './invoiceHelper'

const formatHelper = {
  /**
   * Formats a numeric value into Indonesian Rupiah format (e.g. "Rp 1.500.000").
   * Base currency protocol: IDR.
   */
  'format-Rupiah': (amount) => {
    const numeric = Number(amount) || 0
    return `Rp ${numeric.toLocaleString('id-ID')}`
  },

  /**
   * Formats an integer or float with standard thousand separators (e.g. "1.500.000").
   */
  'format-Number': (num) => {
    const numeric = Number(num) || 0
    return numeric.toLocaleString('id-ID')
  },

  /**
   * Formats an ISO date into English short date format (e.g. "Oct 20, 2026").
   */
  'format-ShortDate': (dateVal) => {
    if (!dateVal) return ''
    const d = new Date(dateVal)
    if (isNaN(d.getTime())) return String(dateVal)
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })
  },

  /**
   * Formats large numeric KPI metrics compactly (e.g. 1.5K, 2.3M, 1.2B).
   */
  'format-CompactNumber': (num) => {
    const numeric = Number(num) || 0
    if (Math.abs(numeric) >= 1_000_000_000) {
      return `${(numeric / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`
    }
    if (Math.abs(numeric) >= 1_000_000) {
      return `${(numeric / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
    }
    if (Math.abs(numeric) >= 1_000) {
      return `${(numeric / 1_000).toFixed(1).replace(/\.0$/, '')}K`
    }
    return String(numeric)
  },

  /**
   * Formats a float/decimal number into a clean percentage string (e.g. "24.5%").
   */
  'format-Percentage': (value, decimals = 1) => {
    const numeric = Number(value) || 0
    return `${numeric.toFixed(decimals).replace(/\.0+$/, '')}%`
  },

  'format-InvoiceDate': formatInvoiceDate,
  'calculate-PaymentTerms': calculatePaymentTerms,
}

// CamelCase references for direct dot-notation access
formatHelper.formatRupiah = formatHelper['format-Rupiah']
formatHelper.formatNumber = formatHelper['format-Number']
formatHelper.formatShortDate = formatHelper['format-ShortDate']
formatHelper.formatCompactNumber = formatHelper['format-CompactNumber']
formatHelper.formatPercentage = formatHelper['format-Percentage']
formatHelper.formatInvoiceDate = formatHelper['format-InvoiceDate']
formatHelper.calculatePaymentTerms = formatHelper['calculate-PaymentTerms']

// Direct named exports for ES Module destructuring
export const formatRupiah = formatHelper['format-Rupiah']
export const formatNumber = formatHelper['format-Number']
export const formatShortDate = formatHelper['format-ShortDate']
export const formatCompactNumber = formatHelper['format-CompactNumber']
export const formatPercentage = formatHelper['format-Percentage']
export { formatInvoiceDate, calculatePaymentTerms }

export default formatHelper
