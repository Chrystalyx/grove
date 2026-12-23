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
  /**
   * Generates and triggers download of a multi-page A4 PDF document from an HTML DOM node.
   * Slices tall content cleanly across portrait A4 pages (210mm x 297mm).
   */
  'generate-DocumentPdf': async (element, filename = 'Grove_SDLC_Document.pdf') => {
    if (!element) {
      throw new Error('Target document element not found for PDF generation')
    }

    const prevWidth = element.style.width
    const prevMaxWidth = element.style.maxWidth
    element.style.width = '794px'
    element.style.maxWidth = '794px'

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: 1024,
      })

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
        compress: true,
      })

      const pageWidth = pdf.internal.pageSize.getWidth() // 210mm
      const pageHeight = pdf.internal.pageSize.getHeight() // 297mm
      const pageCanvasHeight = Math.floor((canvas.width * pageHeight) / pageWidth)
      const totalPages = Math.max(1, Math.ceil(canvas.height / pageCanvasHeight))

      for (let page = 0; page < totalPages; page++) {
        if (page > 0) pdf.addPage()

        const sourceY = page * pageCanvasHeight
        const sliceHeight = Math.min(pageCanvasHeight, canvas.height - sourceY)

        const sliceCanvas = document.createElement('canvas')
        sliceCanvas.width = canvas.width
        sliceCanvas.height = sliceHeight

        const ctx = sliceCanvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height)
        ctx.drawImage(
          canvas,
          0,
          sourceY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        )

        const sliceImg = sliceCanvas.toDataURL('image/jpeg', 0.96)
        const renderedHeightMm = (sliceHeight * pageWidth) / canvas.width
        pdf.addImage(sliceImg, 'JPEG', 0, 0, pageWidth, renderedHeightMm)
      }

      pdf.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`)
    } finally {
      element.style.width = prevWidth
      element.style.maxWidth = prevMaxWidth
    }
  },

  /**
   * Prints any printable HTML document cleanly using an isolated hidden iframe.
   */
  'print-HtmlDocument': (
    element,
    title = 'Grove Document',
    sheetId = 'printable-sdlc-sheet'
  ) => {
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
          <title>${String(title).replace(/[<>]/g, '')}</title>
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
            #${sheetId} {
              width: 100% !important;
              max-width: 100% !important;
              min-height: 0 !important;
              margin: 0 !important;
              padding: 0 !important;
              border: none !important;
              box-shadow: none !important;
              overflow: visible !important;
            }
            .sdlc-print-block {
              break-inside: avoid;
              page-break-inside: avoid;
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
pdfHelper.generateDocumentPdf = pdfHelper['generate-DocumentPdf']
pdfHelper.printHtmlDocument = pdfHelper['print-HtmlDocument']

// Direct named exports for ES Module destructuring
export const generateInvoicePdf = pdfHelper['generate-InvoicePdf']
export const printInvoiceDocument = pdfHelper['print-InvoiceDocument']
export const generateDocumentPdf = pdfHelper['generate-DocumentPdf']
export const printHtmlDocument = pdfHelper['print-HtmlDocument']

export default pdfHelper
