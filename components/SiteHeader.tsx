'use client'

import { useEffect, useRef, useState } from 'react'
import DesktopHoverNav from '@/components/DesktopHoverNav'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import { homeNavItems, siteNavItems, type NavLang } from '@/lib/navigation'

type SiteHeaderProps = {
  lang: NavLang
  onLanguageChange: (lang: NavLang) => void
  active: 'home' | 'news' | 'intelligence' | 'studio' | 'power-suppliers' | 'incubating'
}

export default function SiteHeader({ lang, onLanguageChange, active }: SiteHeaderProps) {
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const home = active === 'home'
  const items = home ? homeNavItems : siteNavItems
  const zh = lang === 'zh'

  useEffect(() => {
    if (!open) return
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    function close() { setOpen(false) }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        close()
        toggle.current?.focus()
      }
    }
    const desktop = matchMedia('(min-width: 1024px)')
    desktop.addEventListener('change', close)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      desktop.removeEventListener('change', close)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <header ref={header} className="site-header">
      <div className="site-bar">
        <a href={home ? '#top' : '/'} className="site-brand" onClick={() => setOpen(false)}>
          <svg width="31" height="31" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.5" />
            <ellipse cx="16" cy="16" rx="16" ry="5" transform="rotate(-36 16 16)" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="23" cy="8" r="2.6" fill="var(--ice)" />
          </svg>
          SHAWN WICK
        </a>
        <DesktopHoverNav items={items} lang={lang} activeKey={active} className="hidden items-center lg:flex" />
        <div className="flex items-center gap-2">
          <LanguageSwitcher currentLang={lang} onLanguageChange={onLanguageChange} />
          <button ref={toggle} type="button" aria-expanded={open} aria-controls="mobile-nav"
            aria-label={open ? (zh ? '关闭菜单' : 'Close menu') : (zh ? '打开菜单' : 'Open menu')}
            className="grid h-11 w-11 place-items-center lg:hidden" onClick={() => setOpen(!open)}>
            <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d={open ? 'M5 5l14 14M5 19L19 5' : 'M2 8h20M2 16h20'} />
            </svg>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" hidden={!open} aria-label={zh ? '主导航' : 'Main navigation'} className="lg:hidden">
        {items.map(item => (
          <a key={item.key} href={item.href} aria-current={active === item.key ? 'page' : undefined}
            onClick={() => setOpen(false)}>
            {item.label[lang]}<span aria-hidden="true">{item.href.startsWith('#') ? '↓' : '↗'}</span>
          </a>
        ))}
      </nav>
    </header>
  )
}
