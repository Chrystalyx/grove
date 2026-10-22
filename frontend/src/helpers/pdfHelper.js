import html2canvas from 'html2canvas-pro'
import { jsPDF } from 'jspdf'

const pdfHelper = {
  /**
   * Generates and triggers download of a high-resolution A4 PDF document from an HTML DOM node.
   */
  'generate-InvoicePdf': async (element, filename = 'Grove_Invoice.pdf') => {
    if (!element) {
      throw new Error('Target document element not found for PDF generation')
    }

    const prevWidth = element.style.width
    const prevMaxWidth = element.style.maxWidth
    element.style.width = '794px' // Exactly 210mm at standard 96 DPI
    element.style.maxWidth = '794px'

    try {
      const canvas = await html2canvas(element, {
        scale: 2, // 2x Retina sampling for crisp typography
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: 1024,
      })

      const imgData = canvas.toDataURL('image/jpeg', 0.98)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      })

      const pdfWidth = pdf.internal.pageSize.getWidth() // 210mm
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, Math.min(pdfHeight, 297))
      pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
    } finally {
      element.style.width = prevWidth
      element.style.maxWidth = prevMaxWidth
    }
  },

  /**
   * Prints the invoice document cleanly using an isolated hidden iframe,
   * avoiding modal bounds, dark mode bleed, and parent overflow clipping.
   */
  'print-InvoiceDocument': (element) => {
    if (!element) {
      window.print()
      return
    }

    const iframe = document.createElement('iframe')
    iframe.style.position = 'fixed'
    iframe.style.right = '0'
    iframe.style.bottom = '0'
    iframe.style.width = '0'
    iframe.style.height = '0'
    iframe.style.border = '0'
    iframe.setAttribute('aria-hidden', 'true')
    document.body.appendChild(iframe)

    const iframeDoc = iframe.contentWindow.document

    const headStyles = Array.from(
      document.querySelectorAll('link[rel="stylesheet"], style')
    )
      .map((el) => el.outerHTML)
      .join('\n')

    iframeDoc.open()
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice</title>
          ${headStyles}
          <style>
            @page {
              size: A4 portrait;
              margin: 10mm;
            }
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              box-sizing: border-box !important;
            }
            html, body {
              background: #ffffff !important;
              color: #111827 !important;
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
              height: auto !important;
              overflow: visible !important;
            }
            #printable-invoice-sheet {
              width: 100% !important;
              max-width: 100% !important;
              min-height: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              border: none !important;
              box-shadow: none !important;
              overflow: visible !important;
            }
          </style>
        </head>
        <body class="bg-white text-zinc-900">
          ${element.outerHTML}
        </body>
      </html>
    `)
    iframeDoc.close()

    const triggerPrint = () => {
      try {
        iframe.contentWindow.focus()
        iframe.contentWindow.print()
      } finally {
        setTimeout(() => {
          if (iframe.parentNode) {
            iframe.parentNode.removeChild(iframe)
          }
        }, 1500)
      }
    }

    if (iframeDoc.readyState === 'complete') {
      setTimeout(triggerPrint, 250)
    } else {
      iframe.onload = () => setTimeout(triggerPrint, 250)
    }
  },
}

// CamelCase references for direct dot-notation access
pdfHelper.generateInvoicePdf = pdfHelper['generate-InvoicePdf']
pdfHelper.printInvoiceDocument = pdfHelper['print-InvoiceDocument']

// Direct named exports for ES Module destructuring
export const generateInvoicePdf = pdfHelper['generate-InvoicePdf']
export const printInvoiceDocument = pdfHelper['print-InvoiceDocument']

export default pdfHelper
