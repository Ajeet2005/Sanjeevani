/*
 * i18n/index.js — Internationalization setup using i18next + react-i18next
 * Supports English ('en') and Nepali ('ne') with localStorage persistence.
 */
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import ne from './ne.json';

const LANG_STORAGE_KEY = 'sanjeevani_lang';

const savedLang = (() => {
  try {
    const val = localStorage.getItem(LANG_STORAGE_KEY);
    return val === 'ne' || val === 'en' ? val : 'en';
  } catch {
    return 'en';
  }
})();

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ne: { translation: ne },
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

i18n.on('languageChanged', (lng) => {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lng);
  } catch {
    // Ignore storage errors
  }
  document.documentElement.lang = lng;
});

document.documentElement.lang = savedLang;

export default i18n;
