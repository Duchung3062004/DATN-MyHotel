import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { LOCALES } from '@/constants'

// Import translation files from new modular structure
import enTranslations from './locales/en/index.js'
import viTranslations from './locales/vi/index.js'

const resources = {
  [LOCALES.EN]: {
    translation: enTranslations
  },
  [LOCALES.VI]: {
    translation: viTranslations
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: LOCALES.VI, // default language
    fallbackLng: LOCALES.EN,
    debug: import.meta.env.NODE_ENV === 'development',

    interpolation: {
      escapeValue: false // react already does escaping
    }
  })

export default i18n

