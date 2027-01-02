import React, { useState, useEffect } from 'react'
import {
  User,
  Lock,
  Sun,
  Moon,
  CheckCircle2,
  XCircle,
  Loader2,
  ShieldCheck,
  Building2,
  Download,
  Save,
} from 'lucide-react'
import { useAuth } from '@/context/authContext'
import { useStudioProfile } from '@/context/studioProfileContext'
import { authService, integrationsService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useToast } from '@/context/toastContext'

const EMPTY_PROFILE = {
  studioName: '',
  whatsappNumber: '',
  contactEmail: '',
  bankName: '',
  bankAccountNumber: '',
  bankAccountHolder: '',
  swiftCode: '',
}

export default function SettingsPage() {
  const { user } = useAuth()
  const { refreshStudioProfile } = useStudioProfile()
  const toast = useToast()
  const { data: statusRes, loading: statusLoading } = useApi(() =>
    integrationsService.getStatus()
  )
  const { data: profileRes } = useApi(() => integrationsService.getStudioProfile())

  const status = statusRes?.data || statusRes || {}

  const [isDarkMode, setIsDarkMode] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : true
  )

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const [studioProfile, setStudioProfile] = useState(EMPTY_PROFILE)
  const [savingProfile, setSavingProfile] = useState(false)
  const [exportingBackup, setExportingBackup] = useState(false)

  useEffect(() => {
    const raw = profileRes?.data || profileRes
    if (raw && typeof raw === 'object') {
      setStudioProfile((prev) => ({ ...prev, ...raw }))
    }
  }, [profileRes])

  const toggleTheme = () => {
    const nextDark = !isDarkMode
    setIsDarkMode(nextDark)
    if (nextDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
    toast.success?.(`Switched to ${nextDark ? 'Dark' : 'Light'} mode`)
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    if (!currentPassword || !newPassword) return
    if (newPassword.length < 6) {
      toast.error?.('New password must be at least 6 characters')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error?.('New password and confirmation do not match')
      return
    }
    setSavingPassword(true)
    try {
      await authService.changePassword({ currentPassword, newPassword })
      toast.success?.('Password updated successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update password')
    } finally {
      setSavingPassword(false)
    }
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      await integrationsService.updateStudioProfile(studioProfile)
      await refreshStudioProfile()
      toast.success?.('Studio business profile saved to MySQL')
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save studio profile')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleDownloadBackup = async () => {
    setExportingBackup(true)
    try {
      const res = await integrationsService.exportBackupJson()
      const payload = res?.data || res
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `grove-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      toast.success?.('Backup JSON downloaded')
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Backup export failed')
    } finally {
      setExportingBackup(false)
    }
  }

  const integrations = [
    {
      label: 'Telegram Bot Bridge',
      desc: 'Commands: /ops, /report, /agents, /status',
      configured: Boolean(status?.telegram?.configured),
    },
    {
      label: 'Google Lighthouse (PageSpeed Insights)',
      desc: status?.lighthouse?.apiKeyConfigured
        ? 'API key active for high quota'
        : 'Running on public quota (optional key)',
      configured: true,
    },
    {
      label: 'Google Analytics 4 (GA4 Data API)',
      desc: status?.ga4?.configured
        ? `Property ID ${status.ga4.propertyId}`
        : 'Set GA4_* env vars and grant Viewer access',
      configured: Boolean(status?.ga4?.configured),
    },
  ]

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
          Settings
        </h2>
        <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
          Manage your studio profile, account security, data backups, and connected integrations.
        </p>
      </div>

      {/* Account Profile Summary */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <User className="w-4 h-4 text-emerald-500" />
          <span>Active Account</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-zinc-500 block">Name</span>
            <strong className="text-zinc-900 dark:text-zinc-100">{user?.name || '-'}</strong>
          </div>
          <div>
            <span className="text-zinc-500 block">Username</span>
            <strong className="font-mono text-zinc-900 dark:text-zinc-100">
              {user?.username || '-'}
            </strong>
          </div>
          <div>
            <span className="text-zinc-500 block">Email</span>
            <strong className="text-zinc-900 dark:text-zinc-100">{user?.email || '-'}</strong>
          </div>
          <div>
            <span className="text-zinc-500 block">Role</span>
            <strong className="text-emerald-600 dark:text-emerald-400">
              {user?.role || '-'}
            </strong>
          </div>
        </div>
      </div>

      {/* Studio Business Profile */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Building2 className="w-4 h-4 text-emerald-500" />
          <span>Studio Business Profile &amp; Wire Details</span>
        </div>
        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Studio Name (e.g. Grove Technologies Inc.)"
            value={studioProfile.studioName}
            onChange={(e) => setStudioProfile({ ...studioProfile, studioName: e.target.value })}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="text"
            placeholder="WhatsApp Number (e.g. 6285865840194)"
            value={studioProfile.whatsappNumber}
            onChange={(e) => setStudioProfile({ ...studioProfile, whatsappNumber: e.target.value })}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="email"
            placeholder="Official Email (e.g. contact@grovelabs.id)"
            value={studioProfile.contactEmail}
            onChange={(e) => setStudioProfile({ ...studioProfile, contactEmail: e.target.value })}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="text"
            placeholder="Bank Name (e.g. Bank Mandiri)"
            value={studioProfile.bankName}
            onChange={(e) => setStudioProfile({ ...studioProfile, bankName: e.target.value })}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="text"
            placeholder="Bank Account Number"
            value={studioProfile.bankAccountNumber}
            onChange={(e) => setStudioProfile({ ...studioProfile, bankAccountNumber: e.target.value })}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="text"
            placeholder="Account Holder"
            value={studioProfile.bankAccountHolder}
            onChange={(e) => setStudioProfile({ ...studioProfile, bankAccountHolder: e.target.value })}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="text"
            placeholder="SWIFT Code (optional)"
            value={studioProfile.swiftCode}
            onChange={(e) => setStudioProfile({ ...studioProfile, swiftCode: e.target.value })}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save Business Profile</span>
            </button>
          </div>
        </form>
      </div>

      {/* Security & Portal Status + Appearance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-2 text-xs">
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Security &amp; Portal Status
          </h3>
          <p className="text-zinc-600 dark:text-zinc-400">
            Admin Login Route: <code className="font-mono text-emerald-600 dark:text-emerald-400">/grove-portal</code>
          </p>
          <p className="text-zinc-600 dark:text-zinc-400">
            Legacy <code className="font-mono">/login</code>: Redirected silently to Home
          </p>
          <p className="text-zinc-600 dark:text-zinc-400">
            Authentication: JWT Bearer + RBAC Guards
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Appearance Theme
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Toggle Light / Dark mode.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-100 cursor-pointer"
          >
            {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-600" />}
            <span>{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <Lock className="w-4 h-4 text-emerald-500" />
          <span>Change Password</span>
        </div>
        <form onSubmit={handlePasswordSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="password"
            required
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="password"
            required
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <input
            type="password"
            required
            placeholder="Confirm new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs outline-hidden focus:border-emerald-500"
          />
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Update Password</span>
            </button>
          </div>
        </form>
      </div>

      {/* Data Backup / Export JSON */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Data Backup &amp; Export (JSON)
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Download a live snapshot of Catalogue Pricelist, Projects, Blogs, and CRM Leads.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadBackup}
          disabled={exportingBackup}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          {exportingBackup ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
          <span>Download Backup JSON</span>
        </button>
      </div>

      {/* Connected Integrations Status */}
      <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>System Integrations Status</span>
        </div>

        {statusLoading ? (
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Checking integrations...</span>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {integrations.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{item.desc}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                    item.configured
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                      : 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700'
                  }`}
                >
                  {item.configured ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Active</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3" />
                      <span>Not Configured</span>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
