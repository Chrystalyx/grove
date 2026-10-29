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
    fallbackLng: 'en',
    defaultNS: 'user',
    ns: ['user'],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'grove_i18nextLng',
    },
  })

export default i18n
