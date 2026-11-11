import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import enUser from './locales/en/user.json'
import idUser from './locales/id/user.json'

const resources = {
  en: {
    user: enUser,
  },
  id: {
    user: idUser,
  },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    supportedLngs: ['id', 'en'],
    fallbackLng: 'id',
    defaultNS: 'user',
    ns: ['user'],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['querystring', 'localStorage', 'navigator'],
      lookupQuerystring: 'lang',
      caches: ['localStorage'],
      lookupLocalStorage: 'grove_i18nextLng',
    },
  })

if (typeof document !== 'undefined') {
  const applyHtmlLang = (lng) => {
    const clean = String(lng || 'id').toLowerCase().startsWith('en') ? 'en' : 'id'
    document.documentElement.lang = clean
  }
  applyHtmlLang(i18n.language)
  i18n.on('languageChanged', applyHtmlLang)
}

export default i18n
