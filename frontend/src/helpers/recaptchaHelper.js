let recaptchaScriptPromise = null

function loadRecaptchaScript(siteKey) {
  if (typeof window === 'undefined' || !siteKey) {
    return Promise.resolve(false)
  }

  if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
    return Promise.resolve(true)
  }

  if (recaptchaScriptPromise) {
    return recaptchaScriptPromise
  }

  recaptchaScriptPromise = new Promise((resolve) => {
    const existingScript = document.getElementById('google-recaptcha-v3-script')
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true), { once: true })
      existingScript.addEventListener('error', () => {
        recaptchaScriptPromise = null
        resolve(false)
      }, { once: true })
      return
    }

    const script = document.createElement('script')
    script.id = 'google-recaptcha-v3-script'
    script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`
    script.async = true
    script.defer = true
    script.onload = () => resolve(true)
    script.onerror = () => {
      recaptchaScriptPromise = null
      resolve(false)
    }
    document.head.appendChild(script)
  })

  return recaptchaScriptPromise
}

const recaptchaHelper = {
  /**
   * Preloads Google reCAPTCHA v3 so the default floating badge stays visible
   * immediately without waiting for a form submission.
   */
  'preload-RecaptchaScript': () => {
    const siteKey = String(import.meta.env.VITE_RECAPTCHA_SITE_KEY || '').trim()
    if (!siteKey) return Promise.resolve(false)
    return loadRecaptchaScript(siteKey)
  },

  /**
   * Loads Google reCAPTCHA v3 (keeping the default badge visible) and executes
   * the given action. Returns null if VITE_RECAPTCHA_SITE_KEY is not configured.
   */
  'execute-RecaptchaAction': async (action = 'submit') => {
    const siteKey = String(import.meta.env.VITE_RECAPTCHA_SITE_KEY || '').trim()
    if (!siteKey) return null

    const loaded = await loadRecaptchaScript(siteKey)
    if (!loaded || !window.grecaptcha) return null

    return new Promise((resolve) => {
      window.grecaptcha.ready(async () => {
        try {
          const token = await window.grecaptcha.execute(siteKey, { action })
          resolve(token || null)
        } catch {
          resolve(null)
        }
      })
    })
  },
}

recaptchaHelper.preloadRecaptchaScript = recaptchaHelper['preload-RecaptchaScript']
recaptchaHelper.executeRecaptchaAction = recaptchaHelper['execute-RecaptchaAction']

export const preloadRecaptchaScript = recaptchaHelper['preload-RecaptchaScript']
export const executeRecaptchaAction = recaptchaHelper['execute-RecaptchaAction']

export default recaptchaHelper
