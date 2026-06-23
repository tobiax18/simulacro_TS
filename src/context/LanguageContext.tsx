'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import esTranslations from '../translations/es.json';
import enTranslations from '../translations/en.json';
import ptTranslations from '../translations/pt.json';

type Language = 'es' | 'en' | 'pt';

const translations: Record<Language, Record<string, string>> = {
  es: esTranslations,
  en: enTranslations,
  pt: ptTranslations,
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof esTranslations | string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('es');

  useEffect(() => {
    const stored = localStorage.getItem('lang') as Language;
    if (stored && ['es', 'en', 'pt'].includes(stored)) {
      setLanguageState(stored);
    } else {
      // Auto-detect browser language if possible
      const navLang = navigator.language.substring(0, 2);
      if (['es', 'en', 'pt'].includes(navLang)) {
        setLanguageState(navLang as Language);
      }
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('lang', lang);
  };

  const t = (key: string): string => {
    const dict = translations[language];
    return dict[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
