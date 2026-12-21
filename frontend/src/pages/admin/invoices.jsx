import React, { useState, useMemo } from 'react'
import { Plus } from 'lucide-react'
import { useToast } from '@/context/toastContext'
import InvoiceKpiCards from '@/components/admin/invoices/invoiceKpiCards'
import InvoiceTable from '@/components/admin/invoices/invoiceTable'
import InvoiceDetailsModal from '@/components/admin/invoices/invoiceDetailsModal'
import InvoicePreviewModal from '@/components/admin/invoices/invoicePreviewModal'
import CreateInvoiceModal from '@/components/admin/invoices/createInvoiceModal'
import { invoiceService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { formatShortDate, formatRupiah } from '@/helpers'

export default function InvoicesPage() {
  const toast = useToast()
  const { data: apiData, loading, error, refetch } = useApi(() => invoiceService.getInvoices({ limit: 100 }))

  const invoices = useMemo(() => {
    if (!apiData) return []
    const rows = Array.isArray(apiData) ? apiData : apiData.data || []
    return rows.map((inv) => ({
      id: inv.id,
      client: inv.client,
      contact: inv.contact,
      service: inv.service,
      amount: Number(inv.amount) || 0,
      issueDate: formatShortDate(inv.issueDate),
      rawIssueDate: inv.issueDate,
      dueDate: formatShortDate(inv.dueDate),
      rawDueDate: inv.dueDate,
      status: inv.status || 'pending',
      workspace: inv.workspace,
      items: inv.items
        ? inv.items.map((it) => ({
            desc: it.description || it.desc,
            qty: it.quantity || it.qty || 1,
            price: Number(it.price) || Number(it.amount) || 0,
          }))
        : [],
    }))
  }, [apiData])

  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDetailInvoice, setSelectedDetailInvoice] = useState(null)
  const [selectedPdfInvoice, setSelectedPdfInvoice] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [updatingStatusId, setUpdatingStatusId] = useState(null)

  const [newClient, setNewClient] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newService, setNewService] = useState('')
  const [newAmount, setNewAmount] = useState('')
  const [newDueDate, setNewDueDate] = useState('')

  const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.amount, 0)
  const paidTotal = invoices.filter((i) => i.status === 'paid').reduce((acc, i) => acc + i.amount, 0)
  const pendingTotal = invoices.filter((i) => i.status === 'pending').reduce((acc, i) => acc + i.amount, 0)
  const overdueTotal = invoices.filter((i) => i.status === 'overdue').reduce((acc, i) => acc + i.amount, 0)

  const handleUpdateStatus = async (invoice, nextStatus) => {
    if (!invoice || !nextStatus || invoice.status === nextStatus) return
    setUpdatingStatusId(invoice.id)
    try {
      await invoiceService.updateStatus(invoice.id, nextStatus)
      setSelectedDetailInvoice((prev) =>
        prev && prev.id === invoice.id ? { ...prev, status: nextStatus } : prev
      )
      if (nextStatus === 'paid') {
        toast.success(
          'Invoice Marked as Paid',
          `Invoice #${invoice.id} is paid and a settled Client Revenue transaction was recorded in Finance.`
        )
      } else {
        toast.success(
          'Invoice Status Updated',
          `Invoice #${invoice.id} status changed to ${nextStatus}.`
        )
      }
      await refetch()
    } catch (err) {
      toast.error(
        'Status update failed',
        err?.response?.data?.message || err.message
      )
    } finally {
      setUpdatingStatusId(null)
    }
  }

  const handleCreateInvoice = async (e) => {
    e.preventDefault()
    if (!newClient.trim() || !newAmount || !newEmail.trim() || !newService.trim()) return

    try {
      const payload = {
        client: newClient.trim(),
        contact: newEmail.trim(),
        service: newService.trim(),
        amount: parseFloat(newAmount),
        issueDate: new Date().toISOString().slice(0, 10),
        dueDate: newDueDate || undefined,
        status: 'pending',
        items: [
          {
            description: newService.trim(),
            quantity: 1,
            price: parseFloat(newAmount),
          },
        ],
      }

      const result = await invoiceService.createInvoice(payload)
      const createdId = result?.data?.id || 'NEW'

      setIsCreateModalOpen(false)
      toast.success(
        'Invoice Created Successfully',
        `Invoice #${createdId} for ${newClient.trim()} amounting to ${formatRupiah(newAmount)} has been issued.`
      )
      setNewClient('')
      setNewEmail('')
      setNewService('')
      setNewAmount('')
      setNewDueDate('')
      refetch()
    } catch (err) {
      toast.error('Invoice creation failed', err?.response?.data?.message || err.message)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Invoices & Client Billing
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Invoice</span>
        </button>
      </div>

      <InvoiceKpiCards
        totalInvoiced={totalInvoiced}
        paidTotal={paidTotal}
        pendingTotal={pendingTotal}
        overdueTotal={overdueTotal}
      />

      <InvoiceTable
        invoices={invoices}
        loading={loading}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onViewInvoice={setSelectedDetailInvoice}
        onPdfInvoice={setSelectedPdfInvoice}
        onUpdateStatus={handleUpdateStatus}
        updatingStatusId={updatingStatusId}
      />

      <InvoiceDetailsModal
        invoice={selectedDetailInvoice}
        onClose={() => setSelectedDetailInvoice(null)}
        onOpenPdf={(inv) => setSelectedPdfInvoice(inv)}
        onUpdateStatus={handleUpdateStatus}
        isUpdating={Boolean(
          selectedDetailInvoice && updatingStatusId === selectedDetailInvoice.id
        )}
      />

      <InvoicePreviewModal
        selectedInvoice={selectedPdfInvoice}
        onClose={() => setSelectedPdfInvoice(null)}
      />

      <CreateInvoiceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        newClient={newClient}
        setNewClient={setNewClient}
        newEmail={newEmail}
        setNewEmail={setNewEmail}
        newService={newService}
        setNewService={setNewService}
        newAmount={newAmount}
        setNewAmount={setNewAmount}
        newDueDate={newDueDate}
        setNewDueDate={setNewDueDate}
        onSubmit={handleCreateInvoice}
      />
    </div>
  )
}
