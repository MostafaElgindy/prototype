'use client'

import { createContext, useContext, useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import type { LanguageContextType, Language } from '@/types/database'

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children, initialLanguage, messages }: {
  children: React.ReactNode
  initialLanguage: Language
  messages: Record<string, any>
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage)
  const router = useRouter()
  const pathname = usePathname()

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    // Update HTML direction
    document.documentElement.dir = lang.direction
    document.documentElement.lang = lang.code

    // Update URL if needed
    const pathSegments = pathname.split('/')
    if (pathSegments[1] === 'ar' || pathSegments[1] === 'en') {
      pathSegments[1] = lang.code
      router.push(pathSegments.join('/'))
    }
  }

  const t = (key: string, values?: Record<string, any>): string => {
    const keys = key.split('.')
    let result: any = messages[language.code]
    
    for (const k of keys) {
      if (result && typeof result === 'object' && k in result) {
        result = result[k]
      } else {
        return key // Return key if translation not found
      }
    }

    if (typeof result === 'string' && values) {
      return result.replace(/\{\{(\w+)\}\}/g, (match, key) => values[key] || match)
    }

    return result
  }

  useEffect(() => {
    document.documentElement.dir = language.direction
    document.documentElement.lang = language.code
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, setLanguage, direction: language.direction, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}