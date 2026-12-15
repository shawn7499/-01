'use client'

import { type NavItem, type NavLang } from '@/lib/navigation'

type DesktopHoverNavProps = {
  items: NavItem[]
  lang: NavLang
  activeKey?: string
  className?: string
}

export default function DesktopHoverNav({
  items,
  lang,
  activeKey,
  className,
}: DesktopHoverNavProps) {
  return (
    <nav className={className} aria-label={lang === 'zh' ? '主导航' : 'Main navigation'}>
      {items.map((item) => {
        const isActive = activeKey === item.key

        return (
          <div key={item.key} className="group relative">
            <a
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              className={`text-sm transition ${
                isActive ? 'text-white' : 'text-gray-300 hover:text-white'
              }`}
            >
              {item.label[lang]}
            </a>

            <div className="pointer-events-none absolute left-1/2 top-full z-50 hidden w-64 -translate-x-1/2 pt-3 group-hover:block group-focus-within:block">
              <p className="rounded-xl border border-white/15 bg-black/95 px-4 py-3 text-sm leading-6 text-gray-200 shadow-xl">{item.subtitle[lang]}</p>
            </div>
          </div>
        )
      })}
    </nav>
  )
}
