'use client'

import { createContext, useContext, type ReactNode } from 'react'

const DEFAULT_LOCALE = 'en'

const LocaleContext = createContext<string | undefined>(undefined)

export interface LocaleProviderProps {
  locale: string
  children?: ReactNode
}

export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
}

export function useLocale(): string {
  return useContext(LocaleContext) ?? DEFAULT_LOCALE
}
