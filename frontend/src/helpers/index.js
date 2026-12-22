import formatHelper from './formatHelper'
import invoiceHelper from './invoiceHelper'
import pdfHelper from './pdfHelper'
import recaptchaHelper from './recaptchaHelper'

// Individual helper module namespaces
export { formatHelper, invoiceHelper, pdfHelper, recaptchaHelper }

// Flattened direct exports for seamless destructuring
export * from './formatHelper'
export * from './invoiceHelper'
export * from './pdfHelper'
export * from './recaptchaHelper'

// Unified default export
const helpers = {
  formatHelper,
  invoiceHelper,
  pdfHelper,
  recaptchaHelper,

  ...formatHelper,
  ...invoiceHelper,
  ...pdfHelper,
  ...recaptchaHelper,
}

export default helpers
