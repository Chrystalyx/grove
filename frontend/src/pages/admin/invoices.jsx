import React, { useState } from 'react'
import {
  Plus,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  AlertCircle,
  Printer,
  X,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'

export default function InvoicesPage() {
  const toast = useToast()
  const [invoices, setInvoices] = useState([
    {
      id: 'INV-2026-088',
      client: 'Nexus Cloud Corp',
      contact: 'sarah@nexuscloud.io',
      service: 'Grove Enterprise SLA & Workspace Studio (Annual)',
      amount: 225000000,
      issueDate: 'Oct 01, 2026',
      dueDate: 'Oct 15, 2026',
      status: 'paid',
      items: [
        { desc: 'Grove Enterprise Workspace Studio - 50 Seats License', qty: 1, price: 185000000 },
        { desc: 'Dedicated Telemetry & Custom Gateway Integration', qty: 1, price: 40000000 },
      ],
    },
    {
      id: 'INV-2026-087',
      client: 'Fintech Global Asia',
      contact: 'billing@fintechasia.sg',
      service: 'High-Throughput API Gateway & Dedicated NOC',
      amount: 125000000,
      issueDate: 'Oct 05, 2026',
      dueDate: 'Oct 20, 2026',
      status: 'pending',
      items: [
        { desc: 'Core API Gateway Bandwidth Allocation (100M calls)', qty: 1, price: 95000000 },
        { desc: '24/7 SLA Incident Response Hotline', qty: 1, price: 30000000 },
      ],
    },
    {
      id: 'INV-2026-086',
      client: 'Aura Design Studios',
      contact: 'finance@aurastudio.design',
      service: 'Design Tokens Sync & Realtime Kanban Platform',
      amount: 52000000,
      issueDate: 'Sep 15, 2026',
      dueDate: 'Sep 30, 2026',
      status: 'overdue',
      items: [
        { desc: 'Grove Studio Pro - 15 Designer Seats', qty: 1, price: 52000000 },
      ],
    },
    {
      id: 'INV-2026-085',
      client: 'PT Teknologi Bangsa',
      contact: 'procurement@tekbangsa.co.id',
      service: 'Cloud Infrastructure & Database Backup Deployment',
      amount: 290000000,
      issueDate: 'Sep 20, 2026',
      dueDate: 'Oct 05, 2026',
      status: 'paid',
      items: [
        { desc: 'Automated Disaster Recovery Replication Cluster', qty: 1, price: 230000000 },
        { desc: 'Implementation & Engineer Training On-Site', qty: 1, price: 60000000 },
      ],
    },
    {
      id: 'INV-2026-084',
      client: 'MobileX Labs',
      contact: 'devops@mobilex.tech',
      service: 'Mobile Telemetry & Push Notification Gateway',
      amount: 71000000,
      issueDate: 'Oct 10, 2026',
      dueDate: 'Oct 25, 2026',
      status: 'pending',
      items: [
        { desc: 'Push Notification Stream & Device Analytics', qty: 1, price: 71000000 },
      ],
    },
  ])

  const [activeTab, setActiveTab] = useState('all') // 'all' | 'paid' | 'pending' | 'overdue'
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

  // Filtering
  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.client.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.service.toLowerCase().includes(searchQuery.toLowerCase())

    if (activeTab === 'all') return matchesSearch
    return matchesSearch && inv.status === activeTab
  })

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
      'Invoice Berhasil Dibuat',
      `Invoice #${newInv.id} untuk ${newInv.client} sebesar Rp ${newInv.amount.toLocaleString('id-ID')} telah diterbitkan.`
    )
    setNewClient('')
    setNewEmail('')
    setNewService('')
    setNewAmount('')
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Invoices & Client Billing
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage startup client contracts, enterprise subscriptions, and payment statuses.
          </p>
        </div>

        {/* Create Invoice Button */}
        <button
          type="button"
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Invoice</span>
        </button>
      </div>

      {/* Top 4 Invoicing KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Invoiced */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Total Invoiced
          </span>
          <h3 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 mt-2">
            Rp {totalInvoiced.toLocaleString('id-ID')}
          </h3>
          <p className="text-xs text-zinc-400 mt-1">All contracts & recurring tiers</p>
        </div>

        {/* Paid & Collected */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Paid & Collected
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400 mt-2">
            Rp {paidTotal.toLocaleString('id-ID')}
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            {Math.round((paidTotal / totalInvoiced) * 100)}% collection rate
          </p>
        </div>

        {/* Pending Clearance */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Pending Clearance
            </span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-amber-600 dark:text-amber-400 mt-2">
            Rp {pendingTotal.toLocaleString('id-ID')}
          </h3>
          <p className="text-xs text-zinc-400 mt-1">Within standard Net 14/30</p>
        </div>

        {/* Overdue */}
        <div className="p-5 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Overdue Invoices
            </span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <h3 className="text-2xl font-bold tracking-tight text-rose-600 dark:text-rose-400 mt-2">
            Rp {overdueTotal.toLocaleString('id-ID')}
          </h3>
          <p className="text-xs text-zinc-400 mt-1">Follow-up reminder queued</p>
        </div>
      </div>

      {/* Main Invoices Table Card */}
      <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs space-y-4">
        {/* Filter Tabs & Search Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 rounded-xl text-xs font-medium">
            {[
              { id: 'all', label: 'All Invoices' },
              { id: 'paid', label: 'Paid' },
              { id: 'pending', label: 'Pending' },
              { id: 'overdue', label: 'Overdue' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 font-semibold shadow-2xs'
                    : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <input
              type="text"
              placeholder="Search invoice #, client, service..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden w-56 sm:w-64"
            />
          </div>
        </div>

        {/* Invoices List */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">
                <th className="py-3 px-3">Invoice Number</th>
                <th className="py-3 px-3">Client & Contact</th>
                <th className="py-3 px-3">Service Scope</th>
                <th className="py-3 px-3">Due Date</th>
                <th className="py-3 px-3 text-right">Amount</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
              {filteredInvoices.map((inv) => (
                <tr
                  key={inv.id}
                  className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                >
                  <td className="py-3.5 px-3 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    {inv.id}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                      {inv.client}
                    </div>
                    <div className="text-[11px] text-zinc-400">{inv.contact}</div>
                  </td>
                  <td className="py-3.5 px-3 max-w-[220px]">
                    <span className="truncate block text-zinc-700 dark:text-zinc-300">
                      {inv.service}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-zinc-500 dark:text-zinc-400">
                    {inv.dueDate}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                    Rp {inv.amount.toLocaleString('id-ID')}
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    {inv.status === 'paid' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Paid</span>
                      </span>
                    )}
                    {inv.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-500/20">
                        <Clock className="w-3 h-3" />
                        <span>Pending</span>
                      </span>
                    )}
                    {inv.status === 'overdue' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-500/20">
                        <AlertCircle className="w-3 h-3" />
                        <span>Overdue</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedInvoice(inv)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 font-medium transition-colors text-xs"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Document Preview Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Top Bar inside Invoice */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                  G
                </div>
                <div>
                  <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                    Grove Technologies Inc.
                  </h3>
                  <p className="text-xs text-zinc-400">Cloud & IT Service Solutions</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                  title="Print invoice"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoice(null)}
                  className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Invoice Meta Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-zinc-400">Billed To:</span>
                <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {selectedInvoice.client}
                </h4>
                <p className="text-zinc-500 dark:text-zinc-400">{selectedInvoice.contact}</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100 block">
                  {selectedInvoice.id}
                </span>
                <p className="text-zinc-400 mt-1">Issue Date: {selectedInvoice.issueDate}</p>
                <p className="text-zinc-400">Due Date: {selectedInvoice.dueDate}</p>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-zinc-50 dark:bg-zinc-800/60 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 font-semibold">
                  <tr>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {selectedInvoice.items?.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3 px-3 font-medium text-zinc-800 dark:text-zinc-200">
                        {item.desc}
                      </td>
                      <td className="py-3 px-3 text-center text-zinc-500">{item.qty}</td>
                      <td className="py-3 px-3 text-right font-mono text-zinc-500">
                        Rp {item.price.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-zinc-900 dark:text-zinc-100">
                        Rp {(item.price * item.qty).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Calculation & Settlement Info */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs">
              <div>
                <span className="text-zinc-400 block mb-0.5">Payment Wire Details:</span>
                <p className="font-mono text-zinc-700 dark:text-zinc-300">
                  Bank Mandiri • Acc: 132-00-9842109-1 (IDR)
                </p>
                <p className="text-[11px] text-zinc-400">Swift Code: BMRIIDJA</p>
              </div>

              <div className="text-right space-y-1">
                <span className="text-zinc-400">Total Due:</span>
                <h3 className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100">
                  Rp {selectedInvoice.amount.toLocaleString('id-ID')}
                </h3>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New Invoice Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                Create New Client Invoice
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Client / Company Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nexus Technology Labs"
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Billing Contact Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="billing@nexus.io"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                  Service Description
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grove Workspace Studio Enterprise Tier (Annual)"
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Invoice Amount (Rp IDR)
                  </label>
                  <input
                    type="number"
                    step="1000"
                    required
                    placeholder="25000000"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-zinc-600 dark:text-zinc-400 mb-1">
                    Due Date
                  </label>
                  <input
                    type="text"
                    placeholder="Nov 15, 2026"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors"
                >
                  Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
