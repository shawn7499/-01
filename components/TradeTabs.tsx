import type { NavLang } from '@/lib/navigation'

export default function TradeTabs({ lang, active }: { lang: NavLang; active: 'trade' | 'supply' | 'intl' | 'demand' }) {
  const zh = lang === 'zh'
  const links = [
    { key: 'trade', href: '/trade', label: zh ? '供需入口' : 'Trade map' },
    { key: 'supply', href: '/power-suppliers', label: zh ? '中国供应' : 'China supply' },
    { key: 'intl', href: '/supply', label: zh ? '国际供应' : 'Global supply' },
    { key: 'demand', href: '/demand', label: zh ? '采购需求' : 'Demand' },
  ]
  return <nav className="trade-tabs" aria-label={zh ? '供需导航' : 'Trade navigation'}>
    {links.map(item => <a key={item.key} href={item.href} aria-current={item.key === active ? 'page' : undefined}>{item.label}</a>)}
  </nav>
}
