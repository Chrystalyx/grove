import React, { useState, useEffect, useRef } from 'react'
import {
  Upload,
  Save,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Image as ImageIcon,
  Trash2,
  Sparkles,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { websiteContentService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'
import { RemoteImage } from '@/components/user/shared'

const HERO_SECTION_KEY = 'content-hero'
const HERO_IMAGE_FIELD_KEY = 'hero_image'

export default function HeroContent() {
  const toast = useToast()
  const fileInputRef = useRef(null)

  const [heroImage, setHeroImage] = useState('')
  const [isSaved, setIsSaved] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  // Fetch live Hero content from CMS database
  const { data: apiData, loading, error, refetch } = useApi(
    () => websiteContentService.getContent({ section: HERO_SECTION_KEY }),
    { deps: [] }
  )

  useEffect(() => {
    if (apiData) {
      const sections = apiData?.data?.sections || apiData?.sections || {}
      const heroFields = sections[HERO_SECTION_KEY] || {}
      const imgVal = heroFields[HERO_IMAGE_FIELD_KEY]?.value || ''
      setHeroImage(imgVal)
    }
  }, [apiData])

  // Handle image upload from computer
  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = async () => {
        const base64 = reader.result
        setHeroImage(base64)
        setIsSaved(false)
        toast.success(
          'Image Selected',
          'Click "Publish Changes" to save this hero banner to the live website.'
        )
      }
      reader.readAsDataURL(file)
    } catch (err) {
      toast.error?.('Failed to process image file')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  // Remove the current hero image
  const handleRemoveImage = () => {
    setHeroImage('')
    setIsSaved(false)
  }

  // Save / Publish Hero Image to CMS database
  const handleSave = async (e) => {
    if (e) e.preventDefault()
    setIsSubmitting(true)
    try {
      const items = [
        {
          sectionKey: HERO_SECTION_KEY,
          fieldKey: HERO_IMAGE_FIELD_KEY,
          fieldLabel: 'Hero Main Image',
          fieldType: 'image_url',
          fieldValue: heroImage || '',
        },
      ]

      await websiteContentService.updateContent(items)
      setIsSaved(true)
      toast.success(
        'Hero Image Published',
        'Hero banner image has been updated and applied to the public website.'
      )
      setTimeout(() => setIsSaved(false), 3000)
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to update hero image')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-in fade-in duration-200">
      {/* Hidden file input for uploading single hero image */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageFileChange}
        className="hidden"
      />

      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              Landing Page Hero
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Hero Banner Image
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Upload and manage the single primary hero banner image displayed across the main landing page.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {heroImage && (
            <button
              type="button"
              onClick={handleRemoveImage}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 border border-rose-200/80 dark:border-rose-900/60 rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-700 rounded-xl transition-colors cursor-pointer shadow-2xs disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-emerald-600" />
            )}
            <span>{heroImage ? 'Change Image' : 'Select Image'}</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isSaved ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{isSubmitting ? 'Saving...' : isSaved ? 'Saved & Live!' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl">
          <LiquidWaveSpinner size="md" words={['Loading hero banner...', 'Syncing database...']} />
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-rose-700 dark:text-rose-400 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold underline hover:no-underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Hero Image Container: Displayed as Large as Possible */}
      <div className="rounded-3xl p-4 sm:p-5 bg-zinc-100/90 dark:bg-zinc-800/40 border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs">
        <div className="group relative w-full overflow-hidden rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-sm transition-all duration-200 min-h-[460px] sm:min-h-[580px] lg:min-h-[680px] flex items-center justify-center">
          {heroImage ? (
            <div className="relative size-full overflow-hidden min-h-[460px] sm:min-h-[580px] lg:min-h-[680px]">
              <RemoteImage
                src={heroImage}
                alt="Main Hero Banner"
                className="size-full object-cover rounded-2xl"
              />

              {/* Hover Dark Overlay with Quick Action Buttons */}
              <div className="absolute inset-0 bg-zinc-950/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                <span className="text-white text-sm font-semibold tracking-wide">
                  Hero Banner Image (Live)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white text-zinc-900 shadow-lg hover:bg-emerald-500 hover:text-white transition-all cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Photo</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white shadow-lg hover:bg-rose-700 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>

              {/* Live Badge in Top Right */}
              <div className="absolute top-4 right-4 pointer-events-none">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500 text-white shadow-md">
                  Active Banner
                </span>
              </div>
            </div>
          ) : (
            /* Empty State / Upload Prompt */
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-12 text-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors size-full"
            >
              <div className="w-20 h-20 rounded-3xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 grid place-items-center mb-4 shadow-xs">
                <ImageIcon className="w-10 h-10" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                Upload Hero Banner Image
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-md">
                Click here or browse your computer to upload the main hero image for the landing page.
              </p>
              <button
                type="button"
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 rounded-xl shadow-xs hover:bg-emerald-500 transition-colors pointer-events-none"
              >
                <Upload className="w-4 h-4" />
                <span>Select Hero Image</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
