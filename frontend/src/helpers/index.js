import formatHelper from './formatHelper'
import invoiceHelper from './invoiceHelper'
import pdfHelper from './pdfHelper'

// Individual helper module namespaces
export { formatHelper, invoiceHelper, pdfHelper }

// Flattened direct exports for seamless destructuring
export * from './formatHelper'
export * from './invoiceHelper'
export * from './pdfHelper'

// Unified default export
const helpers = {
  formatHelper,
  invoiceHelper,
  pdfHelper,

  ...formatHelper,
  ...invoiceHelper,
  ...pdfHelper,
}

export default helpers
