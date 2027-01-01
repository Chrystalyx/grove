import formatHelper from './formatHelper'
import invoiceHelper from './invoiceHelper'
import pdfHelper from './pdfHelper'
import recaptchaHelper from './recaptchaHelper'
import ga4Helper from './ga4Helper'

// Individual helper module namespaces
export { formatHelper, invoiceHelper, pdfHelper, recaptchaHelper, ga4Helper }

// Flattened direct exports for seamless destructuring
export * from './formatHelper'
export * from './invoiceHelper'
export * from './pdfHelper'
export * from './recaptchaHelper'
export * from './ga4Helper'

// Unified default export
const helpers = {
  formatHelper,
  invoiceHelper,
  pdfHelper,
  recaptchaHelper,
  ga4Helper,

  ...formatHelper,
  ...invoiceHelper,
  ...pdfHelper,
  ...recaptchaHelper,
  ...ga4Helper,
}

export default helpers
