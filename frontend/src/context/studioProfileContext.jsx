import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { websiteContentService, integrationsService } from '@/services/index'
import { useAuth } from '@/context/authContext'

export const DEFAULT_STUDIO_PROFILE = {
  studioName: 'Grove Technologies Inc.',
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER || '6285865840194').replace(/\D/g, ''),
  contactEmail: 'contact@grovelabs.id',
  bankName: 'Bank Mandiri',
  bankAccountNumber: '132-00-9842109-1',
  bankAccountHolder: 'PT Grove Technologies Indonesia',
  swiftCode: 'BMRIIDJA',
}

function sanitizeDigits(value) {
  return String(value || '').replace(/\D/g, '')
}

function formatWhatsappDisplay(number) {
  const digits = sanitizeDigits(number)
  if (!digits) return '+62 858-6584-0194'
  if (digits.startsWith('62') && digits.length >= 11) {
    const rest = digits.slice(2)
    const p1 = rest.slice(0, 3)
    const p2 = rest.slice(3, 7)
    const p3 = rest.slice(7)
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ''}`
  }
  return `+${digits}`
}

const StudioProfileContext = createContext({
  studioProfile: DEFAULT_STUDIO_PROFILE,
  publicProfile: {
    studioName: DEFAULT_STUDIO_PROFILE.studioName,
    whatsappNumber: DEFAULT_STUDIO_PROFILE.whatsappNumber,
    contactEmail: DEFAULT_STUDIO_PROFILE.contactEmail,
  },
  whatsappDisplay: formatWhatsappDisplay(DEFAULT_STUDIO_PROFILE.whatsappNumber),
  loading: false,
  refreshStudioProfile: async () => {},
})

export function StudioProfileProvider({ children }) {
  const { isAuthenticated, user } = useAuth()
  const [rawProfile, setRawProfile] = useState({})
  const [loading, setLoading] = useState(false)

  const canReadAdminProfile =
    isAuthenticated &&
    (user?.role === 'Super Admin' || user?.role === 'Lead Developer')

  const refreshStudioProfile = useCallback(async () => {
    setLoading(true)
    try {
      const publicRes = await websiteContentService.getPublicStudioProfile()
      const publicData = publicRes?.data || publicRes || {}
      let merged = {
        studioName: publicData.studioName || '',
        whatsappNumber: publicData.whatsappNumber || '',
        contactEmail: publicData.contactEmail || '',
      }

      if (canReadAdminProfile) {
        try {
          const adminRes = await integrationsService.getStudioProfile()
          const adminData = adminRes?.data || adminRes || {}
          merged = { ...merged, ...adminData }
        } catch {
          // Keep public fields if admin profile fetch is unauthorized or offline
        }
      }

      setRawProfile(merged)
    } catch {
      // Keep existing state/defaults when backend is unreachable
    } finally {
      setLoading(false)
    }
  }, [canReadAdminProfile])

  useEffect(() => {
    refreshStudioProfile()
  }, [refreshStudioProfile])

  const studioProfile = useMemo(() => {
    const waDigits =
      sanitizeDigits(rawProfile.whatsappNumber) ||
      DEFAULT_STUDIO_PROFILE.whatsappNumber
    return {
      studioName: rawProfile.studioName?.trim() || DEFAULT_STUDIO_PROFILE.studioName,
      whatsappNumber: waDigits,
      contactEmail:
        rawProfile.contactEmail?.trim() || DEFAULT_STUDIO_PROFILE.contactEmail,
      bankName: rawProfile.bankName?.trim() || DEFAULT_STUDIO_PROFILE.bankName,
      bankAccountNumber:
        rawProfile.bankAccountNumber?.trim() ||
        DEFAULT_STUDIO_PROFILE.bankAccountNumber,
      bankAccountHolder:
        rawProfile.bankAccountHolder?.trim() ||
        DEFAULT_STUDIO_PROFILE.bankAccountHolder,
      swiftCode: rawProfile.swiftCode?.trim() || DEFAULT_STUDIO_PROFILE.swiftCode,
    }
  }, [rawProfile])

  const value = useMemo(
    () => ({
      studioProfile,
      publicProfile: {
        studioName: studioProfile.studioName,
        whatsappNumber: studioProfile.whatsappNumber,
        contactEmail: studioProfile.contactEmail,
      },
      whatsappDisplay: formatWhatsappDisplay(studioProfile.whatsappNumber),
      loading,
      refreshStudioProfile,
    }),
    [studioProfile, loading, refreshStudioProfile]
  )

  return (
    <StudioProfileContext.Provider value={value}>
      {children}
    </StudioProfileContext.Provider>
  )
}

export function useStudioProfile() {
  return useContext(StudioProfileContext)
}
