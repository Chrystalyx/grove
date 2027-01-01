let ga4Initialized = false

const ga4Helper = {
  /**
   * Dynamically injects Google Analytics 4 (gtag.js) only when
   * VITE_GA4_MEASUREMENT_ID is configured in frontend/.env.
   */
  'init-Ga4Tracking': () => {
    if (ga4Initialized || typeof window === 'undefined') return false
    const measurementId = String(import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim()
    if (!measurementId) return false

    window.dataLayer = window.dataLayer || []
    function gtag() {
      window.dataLayer.push(arguments)
    }
    window.gtag = window.gtag || gtag
    window.gtag('js', new Date())
    window.gtag('config', measurementId)

    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
    document.head.appendChild(script)

    ga4Initialized = true
    return true
  },
}

ga4Helper.initGa4Tracking = ga4Helper['init-Ga4Tracking']

export const initGa4Tracking = ga4Helper['init-Ga4Tracking']

export default ga4Helper
