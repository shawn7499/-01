'use client'

import { useEffect, useState } from 'react'
import type { NavLang } from '@/lib/navigation'

const key = 'wick-language'

export default function useSiteLanguage() {
  const [lang, setLang] = useState<NavLang>('zh')

  useEffect(() => {
    function sync() {
      let value: string | null = null
      try { value = localStorage.getItem(key) } catch { /* Preferences are optional. */ }
      setLang(value === 'zh' || value === 'en' ? value : /^zh/i.test(navigator.language) ? 'zh' : 'en')
    }
    sync()
    window.addEventListener('pageshow', sync)
    return () => window.removeEventListener('pageshow', sync)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])

  function changeLanguage(next: NavLang) {
    setLang(next)
    try { localStorage.setItem(key, next) } catch { /* Allow switching without storage. */ }
  }

  return [lang, changeLanguage] as const
}
