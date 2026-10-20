import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import { useToast } from '@/context/toastContext'
import InvoiceKpiCards from '@/components/admin/invoices/invoiceKpiCards'
import InvoiceTable from '@/components/admin/invoices/invoiceTable'
import InvoicePreviewModal from '@/components/admin/invoices/invoicePreviewModal'
import CreateInvoiceModal from '@/components/admin/invoices/createInvoiceModal'
import { initialInvoices } from '@/components/admin/invoices/invoiceConstants'

export default function InvoicesPage() {
  const toast = useToast()
  const [invoices, setInvoices] = useState(initialInvoices)
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Form states for new invoice
  const [newClient, setNewClient] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [newService, setNewService] = useState('')
  const [newAmount, setNewAmount] = useState('')
  const [newDueDate, setNewDueDate] = useState('')

  // Totals calculations
  const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.amount, 0)
  const paidTotal = invoices.filter((i) => i.status === 'paid').reduce((acc, i) => acc + i.amount, 0)
  const pendingTotal = invoices.filter((i) => i.status === 'pending').reduce((acc, i) => acc + i.amount, 0)
  const overdueTotal = invoices.filter((i) => i.status === 'overdue').reduce((acc, i) => acc + i.amount, 0)

  const handleCreateInvoice = (e) => {
    e.preventDefault()
    if (!newClient.trim() || !newAmount) return

    const newInv = {
      id: `INV-2026-0${invoices.length + 89}`,
      client: newClient.trim(),
      contact: newEmail.trim() || 'billing@client.com',
      service: newService.trim() || 'Grove Cloud IT Service Subscription',
      amount: parseFloat(newAmount),
      issueDate: 'Oct 16, 2026',
      dueDate: newDueDate || 'Oct 30, 2026',
      status: 'pending',
      items: [
        { desc: newService.trim() || 'Grove Cloud IT Service', qty: 1, price: parseFloat(newAmount) },
      ],
    }

    setInvoices([newInv, ...invoices])
    setIsCreateModalOpen(false)
    toast.success(
      'Invoice Created Successfully',
      `Invoice #${newInv.id} for ${newInv.client} amounting to Rp ${newInv.amount.toLocaleString('en-US')} has been issued.`
    )
    setNewClient('')
    setNewEmail('')
    setNewService('')
    setNewAmount('')
    setNewDueDate('')
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Invoices & Client Billing
          </h2>
        </div>

        {/* Create Invoice Button */}
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Invoice</span>
        </button>
      </div>

      {/* Top 4 Invoicing KPI Summary Cards */}
      <InvoiceKpiCards
        totalInvoiced={totalInvoiced}
        paidTotal={paidTotal}
        pendingTotal={pendingTotal}
        overdueTotal={overdueTotal}
      />

      {/* Main Invoices Table Card */}
      <InvoiceTable
        invoices={invoices}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSelectInvoice={setSelectedInvoice}
      />

      {/* Invoice Document Preview Modal */}
      <InvoicePreviewModal
        selectedInvoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {/* Create New Invoice Modal */}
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
