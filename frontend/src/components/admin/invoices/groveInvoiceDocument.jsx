import React, { forwardRef } from 'react'
import logoGrove from '@/assets/Logo_Grove.png'
import {
  formatInvoiceDate,
  calculatePaymentTerms,
  formatRupiah,
} from '@/helpers'
import { useStudioProfile } from '@/context/studioProfileContext'

/**
 * Printable & exportable Grove Invoice Document component.
 * Faithfully mirrors Grove_Invoice_Contoh.pdf with dynamic invoice data
 * and a 15-degree rotated transparent Grove watermark.
 */
const GroveInvoiceDocument = forwardRef(function GroveInvoiceDocument(
  { invoice, className = '' },
  ref
) {
  const { studioProfile } = useStudioProfile()
  if (!invoice) return null

  const items =
    Array.isArray(invoice.items) && invoice.items.length > 0
      ? invoice.items.map((it) => ({
          desc: it.desc || it.description || invoice.service,
          qty: Number(it.qty || it.quantity) || 1,
          price: Number(it.price || it.amount) || 0,
        }))
      : [
          {
            desc: invoice.service || 'Grove Enterprise Engineering Workspace Services',
            qty: 1,
            price: Number(invoice.amount) || 0,
          },
        ]

  const computedSubtotal = items.reduce(
    (acc, it) => acc + it.price * it.qty,
    0
  )
  const totalAmount = Number(invoice.amount) || computedSubtotal

  const issueDateStr = formatInvoiceDate(
    invoice.rawIssueDate || invoice.issueDate
  )
  const dueDateStr = formatInvoiceDate(invoice.rawDueDate || invoice.dueDate)
  const paymentTerms = calculatePaymentTerms(
    invoice.rawIssueDate || invoice.issueDate,
    invoice.rawDueDate || invoice.dueDate
  )

  const statusNormalized = (invoice.status || 'pending').toLowerCase()

  return (
    <div
      ref={ref}
      id="printable-invoice-sheet"
      className={`relative w-full max-w-[794px] min-h-[1123px] mx-auto bg-white text-zinc-900 p-8 sm:p-12 shadow-md border border-zinc-200 overflow-hidden flex flex-col justify-between print:min-h-0 print:border-none print:shadow-none print:p-0 print:max-w-none print:overflow-visible ${className}`}
      style={{
        boxSizing: 'border-box',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
      }}
    >
      {/* 15-Degree Rotated Transparent Grove Watermark in Background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0"
      >
        <img
          src={logoGrove}
          alt=""
          className="w-[420px] h-[420px] object-contain opacity-[0.055]"
          style={{
            transform: 'rotate(15deg)',
          }}
        />
      </div>

      {/* Main Content Area (Elevated above watermark) */}
      <div className="relative z-10 flex-1 flex flex-col">
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200">
          <div className="flex items-center gap-3.5">
            <img
              src={logoGrove}
              alt="Grove Logo"
              className="w-13 h-13 object-contain"
            />
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-tight text-zinc-900">
                {studioProfile.studioName.toUpperCase()}
              </h1>
              <p className="text-xs text-zinc-500 font-medium">
                Cloud & IT Workspace Studio Solutions
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                https://grovelabs.id • {studioProfile.contactEmail}
              </p>
            </div>
          </div>

          <div className="text-right">
            <h2 className="text-2xl sm:text-3xl font-black tracking-widest text-zinc-900">
              INVOICE
            </h2>
            <p className="text-xs text-zinc-500 font-medium tracking-wide">
              Faktur Penagihan
            </p>
          </div>
        </div>

        {/* Invoice Info Grid: 2 Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 py-5 text-xs border-b border-zinc-100">
          {/* Left Column: Tagihan Kepada */}
          <div>
            <h3 className="text-[11px] font-bold tracking-wider text-zinc-900 uppercase mb-2.5">
              TAGIHAN KEPADA
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr>
                  <td className="w-20 py-0.5 text-zinc-500 font-medium">Nama</td>
                  <td className="py-0.5 font-semibold text-zinc-900">
                    {invoice.client || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="w-20 py-0.5 text-zinc-500 font-medium">Kontak</td>
                  <td className="py-0.5 text-zinc-700">
                    {invoice.contact || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="w-20 py-0.5 text-zinc-500 font-medium">Usaha</td>
                  <td className="py-0.5 text-zinc-800">
                    {invoice.workspace?.name || invoice.client || '-'}
                  </td>
                </tr>
                <tr>
                  <td className="w-20 py-0.5 text-zinc-500 font-medium">Paket</td>
                  <td className="py-0.5 text-zinc-800 font-medium">
                    {invoice.service || 'Engineering Workspace'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Right Column: Rincian Faktur */}
          <div>
            <h3 className="text-[11px] font-bold tracking-wider text-zinc-900 uppercase mb-2.5">
              RINCIAN FAKTUR
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">No. Invoice</td>
                  <td className="py-0.5 font-mono font-bold text-zinc-900 text-right sm:text-left">
                    {invoice.id}
                  </td>
                </tr>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">Tgl Terbit</td>
                  <td className="py-0.5 text-zinc-700 text-right sm:text-left">
                    {issueDateStr}
                  </td>
                </tr>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">Termin Bayar</td>
                  <td className="py-0.5 text-zinc-700 text-right sm:text-left">
                    {paymentTerms}
                  </td>
                </tr>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">Jatuh Tempo</td>
                  <td className="py-0.5 text-zinc-700 text-right sm:text-left">
                    {dueDateStr}
                  </td>
                </tr>
                <tr>
                  <td className="w-24 py-1 text-zinc-500 font-medium">Status</td>
                  <td className="py-1 text-right sm:text-left">
                    {statusNormalized === 'paid' && (
                      <span className="inline-block px-3 py-0.5 text-[11px] font-bold rounded-sm bg-emerald-100 text-emerald-800 border border-emerald-300">
                        PAID
                      </span>
                    )}
                    {statusNormalized === 'pending' && (
                      <span className="inline-block px-3 py-0.5 text-[11px] font-bold rounded-sm bg-amber-100 text-amber-900 border border-amber-300">
                        PENDING
                      </span>
                    )}
                    {statusNormalized === 'overdue' && (
                      <span className="inline-block px-3 py-0.5 text-[11px] font-bold rounded-sm bg-rose-100 text-rose-900 border border-rose-300">
                        OVERDUE
                      </span>
                    )}
                    {statusNormalized !== 'paid' &&
                      statusNormalized !== 'pending' &&
                      statusNormalized !== 'overdue' && (
                        <span className="inline-block px-3 py-0.5 text-[11px] font-bold rounded-sm bg-zinc-100 text-zinc-800 border border-zinc-300">
                          {statusNormalized.toUpperCase()}
                        </span>
                      )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Line Items Table */}
        <div className="mt-5">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-[#0e3d3b] text-white print:bg-[#0e3d3b] print:text-white border-b-2 border-[#0e3d3b]">
                <th className="py-2.5 px-3 text-left font-bold tracking-wider text-[11px]">
                  DESKRIPSI LAYANAN
                </th>
                <th className="py-2.5 px-3 text-center font-bold tracking-wider text-[11px] w-14">
                  QTY
                </th>
                <th className="py-2.5 px-3 text-right font-bold tracking-wider text-[11px] w-32 sm:w-36">
                  HARGA SATUAN
                </th>
                <th className="py-2.5 px-3 text-right font-bold tracking-wider text-[11px] w-32 sm:w-36">
                  SUBTOTAL
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {items.map((it, idx) => (
                <tr key={idx} className="hover:bg-zinc-50/50 transition-colors">
                  <td className="py-3.5 px-3 font-normal text-zinc-900 leading-relaxed">
                    {it.desc}
                  </td>
                  <td className="py-3.5 px-3 text-center font-medium text-zinc-700">
                    {it.qty}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-zinc-700">
                    {formatRupiah(it.price)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-medium text-zinc-900">
                    {formatRupiah(it.price * it.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Spacer for natural vertical proportion */}
        <div className="flex-1 min-h-[100px] print:min-h-6" />

        {/* Bottom Section: Payment Info & Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 pt-4 border-t border-zinc-200 text-xs">
          {/* Payment Information */}
          <div>
            <h3 className="text-[11px] font-bold tracking-wider text-zinc-900 uppercase mb-2">
              INFORMASI PEMBAYARAN
            </h3>
            <table className="w-full text-xs">
              <tbody>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">Bank</td>
                  <td className="py-0.5 font-medium text-zinc-900">
                    {studioProfile.bankName} (IDR)
                  </td>
                </tr>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">No. Rekening</td>
                  <td className="py-0.5 font-mono font-semibold text-zinc-900">
                    {studioProfile.bankAccountNumber}
                  </td>
                </tr>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">Atas nama</td>
                  <td className="py-0.5 text-zinc-800">
                    {studioProfile.bankAccountHolder}
                  </td>
                </tr>
                <tr>
                  <td className="w-24 py-0.5 text-zinc-500 font-medium">Swift Code</td>
                  <td className="py-0.5 font-mono text-zinc-800">
                    {studioProfile.swiftCode}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="space-y-1">
            <div className="flex justify-between py-1">
              <span className="text-zinc-500 font-medium">Subtotal</span>
              <span className="font-mono text-zinc-900">{formatRupiah(computedSubtotal)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-zinc-500 font-medium">Diskon</span>
              <span className="font-mono text-zinc-900">Rp 0</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-zinc-500 font-medium">0% PPN</span>
              <span className="font-mono text-zinc-900">Rp 0</span>
            </div>

            {/* Total Tagihan Banner */}
            <div className="flex items-center justify-between mt-2.5 px-3 py-2 bg-[#e6f4ea] rounded-sm text-[#0e3d3b]">
              <span className="font-bold tracking-wider uppercase text-xs">
                TOTAL TAGIHAN
              </span>
              <span className="text-base sm:text-lg font-black font-mono">
                {formatRupiah(totalAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Catatan Section */}
        <div className="mt-6 pt-3 border-t border-zinc-100">
          <h3 className="text-[11px] font-bold tracking-wider text-zinc-900 uppercase mb-1">
            CATATAN
          </h3>
          <p className="text-[11px] text-zinc-600 leading-relaxed">
            Mohon lakukan pembayaran sebelum tanggal jatuh tempo dan kirim bukti transfer ke {studioProfile.contactEmail} dengan menyebut nomor invoice. Terima kasih atas kepercayaan Anda.
          </p>
        </div>
      </div>

      {/* Document Footer */}
      <div className="relative z-10 pt-4 mt-6 border-t border-zinc-200 text-center">
        <p className="text-[11px] text-zinc-400 font-medium tracking-wide">
          {studioProfile.studioName} • https://grovelabs.id • {studioProfile.contactEmail}
        </p>
      </div>
    </div>
  )
})

export default GroveInvoiceDocument
