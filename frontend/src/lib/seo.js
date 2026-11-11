import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

export const SITE_URL = 'https://grove.co.id'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/hero-building.png`

function upsertMeta(selector, attributes) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    document.head.appendChild(el)
  }
  Object.entries(attributes).forEach(([key, val]) => {
    if (val !== undefined && val !== null) {
      el.setAttribute(key, String(val))
    }
  })
}

function upsertLink(id, rel, href, extra = {}) {
  let el = document.getElementById(id) || document.head.querySelector(`link[rel="${rel}"]${extra.hreflang ? `[hreflang="${extra.hreflang}"]` : ''}`)
  if (!el) {
    el = document.createElement('link')
    if (id) el.id = id
    document.head.appendChild(el)
  }
  el.setAttribute('rel', rel)
  el.setAttribute('href', href)
  Object.entries(extra).forEach(([k, v]) => {
    if (v !== undefined && v !== null) el.setAttribute(k, String(v))
  })
}

function upsertJsonLd(id, schemaObject) {
  const existing = document.getElementById(id)
  if (!schemaObject) {
    if (existing) existing.remove()
    return
  }
  const script = existing || document.createElement('script')
  script.id = id
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(schemaObject)
  if (!existing) {
    document.head.appendChild(script)
  }
}

/**
 * Normalizes a route path for canonical & hreflang URLs on https://grove.co.id
 */
export function buildCanonicalUrl(path = '/') {
  const cleanPath = !path || path === '/' ? '/' : `/${String(path).replace(/^[/#]+/, '')}`
  return `${SITE_URL}${cleanPath === '/' ? '/' : cleanPath}`
}

/**
 * Declarative SEO hook for bilingual (ID & EN) pages on https://grove.co.id
 *
 * @param {Object} options
 * @param {string} options.title - Localized or explicit page title
 * @param {string} [options.titleId] - Indonesian page title
 * @param {string} [options.titleEn] - English page title
 * @param {string} [options.description] - Localized or explicit meta description
 * @param {string} [options.descriptionId] - Indonesian meta description
 * @param {string} [options.descriptionEn] - English meta description
 * @param {string} [options.path='/'] - Canonical path (e.g. '/', '/projects', '/blog', '/contact')
 * @param {string} [options.image] - Open Graph image URL
 * @param {string} [options.type='website'] - Open Graph type ('website' | 'article')
 * @param {boolean} [options.noindex=false] - Whether to set noindex, nofollow
 * @param {Object|null} [options.schema=null] - Page-specific JSON-LD object
 */
export function usePageSeo({
  title,
  titleId,
  titleEn,
  description,
  descriptionId,
  descriptionEn,
  path = '/',
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  noindex = false,
  schema = null,
} = {}) {
  const { i18n } = useTranslation()
  const lang = i18n.language?.startsWith('id') ? 'id' : 'en'

  useEffect(() => {
    const isId = lang === 'id'
    const resolvedTitle =
      (isId ? titleId : titleEn) ||
      title ||
      (isId
        ? 'Jasa Pembuatan Website & Aplikasi Mobile | Grove'
        : 'Web & Mobile App Development Studio | Grove')

    const resolvedDescription =
      (isId ? descriptionId : descriptionEn) ||
      description ||
      (isId
        ? 'Grove adalah software house & studio rekayasa perangkat lunak terkemuka untuk jasa pembuatan website, aplikasi mobile iOS/Android, SaaS, dan arsitektur cloud.'
        : 'Grove is a full-cycle software engineering studio specializing in custom web development, native-quality iOS & Android mobile apps, SaaS platforms, and cloud architecture.')

    const canonicalUrl = buildCanonicalUrl(path)
    const absoluteImage = image?.startsWith('http')
      ? image
      : `${SITE_URL}${image?.startsWith('/') ? '' : '/'}${image || 'hero-building.png'}`

    // 1. Update HTML lang attribute & content-language meta (Google + Bing i18n signals)
    document.documentElement.lang = isId ? 'id' : 'en'
    upsertMeta('meta[http-equiv="content-language"]', {
      'http-equiv': 'content-language',
      content: isId ? 'id-ID' : 'en-US',
    })

    // 2. Document Title
    document.title = resolvedTitle

    // 3. Standard Meta Description & Robots
    upsertMeta('meta[name="description"]', {
      name: 'description',
      content: resolvedDescription,
    })
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    })

    // 4. Canonical & Reciprocal Hreflang Links
    const idHref = `${canonicalUrl}?lang=id`
    const enHref = `${canonicalUrl}?lang=en`
    upsertLink('canonical-link', 'canonical', canonicalUrl)
    upsertLink('hreflang-id', 'alternate', idHref, { hreflang: 'id' })
    upsertLink('hreflang-en', 'alternate', enHref, { hreflang: 'en' })
    upsertLink('hreflang-x-default', 'alternate', canonicalUrl, { hreflang: 'x-default' })

    // 5. Open Graph Tags
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type })
    upsertMeta('meta[property="og:site_name"]', { property: 'og:site_name', content: 'Grove' })
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: resolvedTitle })
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: resolvedDescription,
    })
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl })
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: absoluteImage })
    upsertMeta('meta[property="og:locale"]', {
      property: 'og:locale',
      content: isId ? 'id_ID' : 'en_US',
    })
    upsertMeta('meta[property="og:locale:alternate"]', {
      property: 'og:locale:alternate',
      content: isId ? 'en_US' : 'id_ID',
    })

    // 6. Twitter Card Tags
    upsertMeta('meta[name="twitter:card"]', {
      name: 'twitter:card',
      content: 'summary_large_image',
    })
    upsertMeta('meta[name="twitter:title"]', {
      name: 'twitter:title',
      content: resolvedTitle,
    })
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: resolvedDescription,
    })
    upsertMeta('meta[name="twitter:image"]', {
      name: 'twitter:image',
      content: absoluteImage,
    })

    // 7. Page-Specific Structured Data (JSON-LD)
    upsertJsonLd('grove-jsonld-page', schema)

    return () => {
      upsertJsonLd('grove-jsonld-page', null)
    }
  }, [
    lang,
    title,
    titleId,
    titleEn,
    description,
    descriptionId,
    descriptionEn,
    path,
    image,
    type,
    noindex,
    schema,
  ])
}

