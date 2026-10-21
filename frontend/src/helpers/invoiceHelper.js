const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const invoiceHelper = {
  /**
   * Calculates a net due date string (YYYY-MM-DD) from an issue date and net days.
   * Identical logic to backend invoiceHelper['calculate-NetDueDate'].
   */
  'calculate-NetDueDate': (issueDate = new Date(), netDays = 7) => {
    const dateObj = new Date(issueDate)
    if (isNaN(dateObj.getTime())) {
      return new Date().toISOString().slice(0, 10)
    }
    dateObj.setDate(dateObj.getDate() + Number(netDays || 7))
    return dateObj.toISOString().slice(0, 10)
  },

  /**
   * Formats an ISO date into English invoice date format (e.g. "October 20, 2026").
   */
  'format-InvoiceDate': (dateVal) => {
    if (!dateVal) return '-'
    const d = new Date(dateVal)
    if (isNaN(d.getTime())) return String(dateVal)
    return `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
  },

  /**
   * Calculates payment terms description in English (e.g. "Net 7 Days").
   */
  'calculate-PaymentTerms': (issueDate, dueDate) => {
    if (!issueDate || !dueDate) return 'Net 7 Days'
    const start = new Date(issueDate)
    const end = new Date(dueDate)
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'Net 7 Days'
    const diffDays = Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)))
    return `Net ${diffDays} Days`
  },

  /**
   * Calculates subtotal, tax amount, and total amount for invoice line items.
   */
  'calculate-InvoiceTotals': (items = [], taxRate = 0) => {
    if (!Array.isArray(items) || items.length === 0) {
      return { subtotal: 0, taxAmount: 0, total: 0 }
    }

    const subtotal = items.reduce((acc, it) => {
      const price = Number(it.price || it.amount) || 0
      const qty = Number(it.qty || it.quantity) || 1
      return acc + price * qty
    }, 0)

    const taxAmount = Math.round(subtotal * (Number(taxRate) || 0))
    const total = subtotal + taxAmount

    return { subtotal, taxAmount, total }
  },

  /**
   * Validates whether an invoice number string conforms to Grove invoice specification:
   * INV-[MONTH][DAY][YEAR]-[RANDOMID] (e.g. INV-OCT212026-1455701).
   */
  'validate-InvoiceNumber': (invoiceId) => {
    if (!invoiceId || typeof invoiceId !== 'string') return false
    const regex = /^INV-[A-Z]{3}\d{6}-\d+$/
    return regex.test(invoiceId)
  },
}

// CamelCase references for direct dot-notation access
invoiceHelper.calculateNetDueDate = invoiceHelper['calculate-NetDueDate']
invoiceHelper.formatInvoiceDate = invoiceHelper['format-InvoiceDate']
invoiceHelper.calculatePaymentTerms = invoiceHelper['calculate-PaymentTerms']
invoiceHelper.calculateInvoiceTotals = invoiceHelper['calculate-InvoiceTotals']
invoiceHelper.validateInvoiceNumber = invoiceHelper['validate-InvoiceNumber']

// Direct named exports for ES Module destructuring
export const calculateNetDueDate = invoiceHelper['calculate-NetDueDate']
export const formatInvoiceDate = invoiceHelper['format-InvoiceDate']
export const calculatePaymentTerms = invoiceHelper['calculate-PaymentTerms']
export const calculateInvoiceTotals = invoiceHelper['calculate-InvoiceTotals']
export const validateInvoiceNumber = invoiceHelper['validate-InvoiceNumber']

export default invoiceHelper
